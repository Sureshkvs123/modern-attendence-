import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb, withTransaction } from '../db/database.js';
import { writeAuditLog } from '../lib/audit.js';
import { hashPassword } from '../lib/authCrypto.js';
import { getServerToday, normalizeTimezone } from '../lib/dates.js';
import { AppError, mapDatabaseError } from '../lib/errors.js';
import { broadcastLiveEvent } from '../lib/liveEvents.js';
import {
  computeTeamDayRows,
  computeTeamSummaries,
  formatWorkDuration,
  resolveAttendanceCounts,
  roundToOneDecimal,
} from '../lib/metrics.js';
import {
  fetchTeamAttendanceEntries,
  fetchTeamsWithDepartments,
  loadAppSettings,
  loadPortalCredentials,
  savePortalCredentials,
} from '../lib/queries.js';
import {
  buildPermanentBackupPayload,
  getStorageOverview,
  resetWorkspaceData,
  restoreFromDiskBackupFile,
  restorePermanentBackup,
  syncDailyAutoBackup,
  writeDiskBackup,
} from '../lib/storage.js';
import { buildExcelBackupBuffer, parseExcelBackupBuffer } from '../lib/excelBackup.js';
import {
  executeUndoAction,
  getLatestUndoState,
  recordUndoAction,
  type AttendanceRowSnapshot,
  type HeadAssignmentSnapshot,
  type HeadUserSnapshot,
  type TeamSnapshot,
} from '../lib/undo.js';
import {
  createHeadSchema,
  createTeamSchema,
  departmentBodySchema,
  isoDateSchema,
  markAttendanceSchema,
  updateCredentialsSchema,
  updateHeadSchema,
  updateSessionDurationSchema,
  updateSettingsSchema,
  updateTeamSchema,
  uuidSchema,
} from '../lib/validation.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

// -----------------------------------------------------------------------------
// 0. ADMIN UNDO ENGINE (Revert recent mistakes cleanly in 1 click)
// -----------------------------------------------------------------------------
adminRouter.get('/undo/latest', (_req, res, next) => {
  try {
    res.json(getLatestUndoState());
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to check undo history.'));
  }
});

adminRouter.post('/undo', (req, res, next) => {
  try {
    const rawActionId =
      typeof req.body?.actionId === 'string' && req.body.actionId.trim()
        ? uuidSchema.parse(req.body.actionId.trim())
        : undefined;

    const undone = executeUndoAction(rawActionId);
    const nowIso = new Date().toISOString();

    writeAuditLog({
      actorId: req.user!.id,
      action: 'ADMIN_UNDO',
      entityType: 'admin_undo',
      entityId: undone.undoneId,
      metadata: {
        revertedAction: undone.actionType,
        summary: undone.summary,
      },
    });

    broadcastLiveEvent({
      type: undone.eventType,
      teamName: undone.teamName,
      markedByName: req.user!.fullName,
      timestamp: nowIso,
    });
    syncDailyAutoBackup();

    const nextState = getLatestUndoState();
    res.json({
      undone: true,
      summary: undone.summary,
      ...nextState,
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Unable to undo the last action.'));
  }
});

// -----------------------------------------------------------------------------
// 1. DASHBOARD OVERVIEW
// -----------------------------------------------------------------------------
adminRouter.get('/dashboard', (req, res, next) => {
  try {
    const settings = loadAppSettings();
    const today = getServerToday(settings.timezone);
    const selectedDate =
      typeof req.query.date === 'string' && req.query.date
        ? isoDateSchema.parse(req.query.date)
        : today;
    const departmentId =
      typeof req.query.departmentId === 'string' && req.query.departmentId
        ? uuidSchema.parse(req.query.departmentId)
        : undefined;
    const search =
      typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    const db = getDb();
    const allTeams = fetchTeamsWithDepartments({ departmentId });
    const entries = fetchTeamAttendanceEntries({ toDate: selectedDate });
    const departments = db
      .prepare(`SELECT id, name FROM departments ORDER BY name ASC`)
      .all() as Array<{ id: string; name: string }>;

    const activeTeamsAll = allTeams.filter((t) => t.isActive);
    const summariesAll = computeTeamSummaries(activeTeamsAll, entries, selectedDate);

    const filteredSummaries = search
      ? summariesAll.filter(
          (t) =>
            t.teamName.toLowerCase().includes(search) ||
            t.departmentName.toLowerCase().includes(search)
        )
      : summariesAll;

    const scopedIds = new Set(activeTeamsAll.map((t) => t.id));
    const totalStrengthAll = activeTeamsAll.reduce((sum, t) => sum + t.totalStrength, 0);
    const todayEntries = entries.filter(
      (e) => e.attendanceDate === selectedDate && scopedIds.has(e.teamId)
    );
    const todayWorkersPresent = todayEntries.reduce((sum, e) => sum + e.workersPresent, 0);
    const teamsWorkingToday = todayEntries.filter((e) => e.workersPresent > 0).length;
    const totalPersonDaysCumulative = filteredSummaries.reduce((acc, s) => acc + s.personDays, 0);

    const teamLookup = new Map(allTeams.map((t) => [t.id, t]));
    const recentActivity = todayEntries
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 12)
      .map((e) => {
        const team = teamLookup.get(e.teamId);
        return {
          id: e.id,
          teamId: e.teamId,
          teamName: team?.name ?? 'Team',
          departmentName: team?.departmentName ?? 'Department',
          attendanceDate: e.attendanceDate,
          workersPresent: e.workersPresent,
          fullDayCount: e.fullDayCount,
          halfDayCount: e.halfDayCount,
          absentCount: e.absentCount,
          totalStrength: team?.totalStrength ?? 0,
          dayValue: e.dayValue,
          markedByName: e.markedByName,
          markedByRole: e.markedByRole,
          markedAt: e.updatedAt,
        };
      });

    const chartData = filteredSummaries.map((s) => ({
      teamId: s.teamId,
      teamName: s.teamName,
      present: s.presentToday,
      strength: s.totalStrength,
      percent: s.attendancePercent,
      workDurationDays: s.workDurationDays,
      personDays: s.personDays,
    }));

    res.json({
      date: selectedDate,
      serverToday: today,
      siteName: settings.site_name,
      timezone: settings.timezone,
      kpis: {
        totalTeamCapacity: totalStrengthAll,
        todayWorkersPresent,
        activeTeams: activeTeamsAll.length,
        teamsWorkingToday,
        totalPersonDaysCumulative,
      },
      departments,
      teamSummaries: filteredSummaries,
      chartData,
      recentActivity,
    });
  } catch (err) {
    next(err);
  }
});

// -----------------------------------------------------------------------------
// 2. MARK ATTENDANCE (Admin can mark/update any active team)
// -----------------------------------------------------------------------------
adminRouter.post('/attendance', (req, res, next) => {
  try {
    const body = markAttendanceSchema.parse(req.body);
    const settings = loadAppSettings();
    const team = fetchTeamsWithDepartments({ teamIds: [body.teamId] })[0];

    if (!team) throw new AppError(404, 'TEAM_NOT_FOUND', 'Team not found.');
    if (!team.isActive) {
      throw new AppError(400, 'TEAM_INACTIVE', 'Cannot mark attendance for an inactive team.');
    }

    const attendanceDate = body.attendanceDate ?? getServerToday(settings.timezone);
    const nowIso = new Date().toISOString();

    const db = getDb();
    const result = withTransaction(db, () => {
      const existing = db
        .prepare(
          `SELECT id, team_id, attendance_date, workers_present, full_day_count, half_day_count, absent_count, day_value, note, marked_by, marked_at, updated_at
           FROM team_attendance
           WHERE team_id = ? AND attendance_date = ?`
        )
        .get(team.id, attendanceDate) as AttendanceRowSnapshot | undefined;

      const resolved = resolveAttendanceCounts({
        workersPresent: body.workersPresent,
        fullDayCount: body.fullDayCount,
        halfDayCount: body.halfDayCount,
        dayValue: body.dayValue,
        defaultDayValue: existing ? (Number(existing.day_value) === 0.5 ? 0.5 : 1.0) : settings.default_day_value,
      });

      const absentCount =
        body.absentCount !== undefined
          ? Math.max(0, Math.floor(body.absentCount))
          : Math.max(0, team.totalStrength - resolved.workersPresent);

      const attendanceId = existing?.id ?? crypto.randomUUID();
      const note = body.note?.trim() || null;

      if (existing) {
        db.prepare(
          `UPDATE team_attendance
           SET workers_present = ?, full_day_count = ?, half_day_count = ?, absent_count = ?, day_value = ?, note = ?, marked_by = ?, marked_at = ?, updated_at = ?
           WHERE id = ?`
        ).run(
          resolved.workersPresent,
          resolved.fullDayCount,
          resolved.halfDayCount,
          absentCount,
          resolved.dayValue,
          note,
          req.user!.id,
          nowIso,
          nowIso,
          existing.id
        );
      } else {
        db.prepare(
          `INSERT INTO team_attendance (id, team_id, attendance_date, workers_present, full_day_count, half_day_count, absent_count, day_value, note, marked_by, marked_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          attendanceId,
          team.id,
          attendanceDate,
          resolved.workersPresent,
          resolved.fullDayCount,
          resolved.halfDayCount,
          absentCount,
          resolved.dayValue,
          note,
          req.user!.id,
          nowIso,
          nowIso
        );
      }

      const splitParts: string[] = [];
      if (resolved.fullDayCount > 0) splitParts.push(`${resolved.fullDayCount} Full`);
      if (resolved.halfDayCount > 0) splitParts.push(`${resolved.halfDayCount} Half`);
      const splitLabel = splitParts.length > 0 ? splitParts.join(' + ') : '0 members';

      const undoSummary = existing
        ? `Updated ${team.name} (${splitLabel})`
        : `Marked ${team.name} (${splitLabel})`;

      const undoActionId = recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: existing ? 'ADMIN_UPDATE_ATTENDANCE' : 'ADMIN_MARK_ATTENDANCE',
        summary: undoSummary,
        payload: existing
          ? { kind: 'restore_attendance', row: existing, teamName: team.name }
          : { kind: 'delete_attendance', attendanceId, teamName: team.name, attendanceDate },
      });

      return {
        attendanceId,
        ...resolved,
        absentCount,
        isUpdate: Boolean(existing),
        undoActionId,
        undoSummary,
      };
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: result.isUpdate ? 'ADMIN_UPDATE_ATTENDANCE' : 'ADMIN_MARK_ATTENDANCE',
      entityType: 'team_attendance',
      entityId: result.attendanceId,
      metadata: {
        teamId: team.id,
        teamName: team.name,
        attendanceDate,
        workersPresent: result.workersPresent,
        fullDayCount: result.fullDayCount,
        halfDayCount: result.halfDayCount,
        absentCount: result.absentCount,
        dayValue: result.dayValue,
      },
    });

    broadcastLiveEvent({
      type: 'attendance_updated',
      teamId: team.id,
      teamName: team.name,
      workersPresent: result.workersPresent,
      fullDayCount: result.fullDayCount,
      halfDayCount: result.halfDayCount,
      dayValue: result.dayValue,
      attendanceDate,
      markedByName: req.user!.fullName,
      timestamp: nowIso,
    });
    syncDailyAutoBackup();

    res.status(result.isUpdate ? 200 : 201).json({
      id: result.attendanceId,
      teamId: team.id,
      teamName: team.name,
      departmentName: team.departmentName,
      attendanceDate,
      workersPresent: result.workersPresent,
      fullDayCount: result.fullDayCount,
      halfDayCount: result.halfDayCount,
      absentCount: result.absentCount,
      dayValue: result.dayValue,
      markedAt: nowIso,
      undoActionId: result.undoActionId,
      undoSummary: result.undoSummary,
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to mark attendance.'));
  }
});

// -----------------------------------------------------------------------------
// 3. ATTENDANCE RECORDS (NO worker names)
// -----------------------------------------------------------------------------
adminRouter.get('/records', (req, res, next) => {
  try {
    const specificDate =
      typeof req.query.date === 'string' && req.query.date
        ? isoDateSchema.parse(req.query.date)
        : undefined;
    let fromDate =
      typeof req.query.fromDate === 'string' && req.query.fromDate
        ? isoDateSchema.parse(req.query.fromDate)
        : specificDate;
    let toDate =
      typeof req.query.toDate === 'string' && req.query.toDate
        ? isoDateSchema.parse(req.query.toDate)
        : specificDate;
    if (fromDate && toDate && fromDate > toDate) {
      [fromDate, toDate] = [toDate, fromDate];
    }
    const departmentId =
      typeof req.query.departmentId === 'string' && req.query.departmentId
        ? uuidSchema.parse(req.query.departmentId)
        : undefined;
    const teamId =
      typeof req.query.teamId === 'string' && req.query.teamId
        ? uuidSchema.parse(req.query.teamId)
        : undefined;

    const teams = fetchTeamsWithDepartments({
      departmentId,
      teamIds: teamId ? [teamId] : undefined,
    });

    const settings = loadAppSettings();
    const filteredTeamIds = teams.map((t) => t.id);
    if (filteredTeamIds.length === 0) {
      res.json({
        timezone: settings.timezone,
        records: [],
        totals: { workersPresent: 0, personDays: 0, workDurationDays: 0 },
      });
      return;
    }

    const entries = fetchTeamAttendanceEntries({ teamIds: filteredTeamIds, fromDate, toDate });
    const records = computeTeamDayRows(new Map(teams.map((t) => [t.id, t])), entries);

    const totals = {
      workersPresent: records.reduce((sum, r) => sum + r.workersPresent, 0),
      personDays: records.reduce((sum, r) => sum + r.personDays, 0),
      workDurationDays: roundToOneDecimal(
        records.reduce((sum, r) => sum + (r.workersPresent > 0 ? r.dayValue : 0), 0)
      ),
    };

    res.json({ timezone: settings.timezone, records, totals });
  } catch (err) {
    next(err);
  }
});

// Delete a mistaken attendance entry (fully undoable!)
adminRouter.delete('/records/:id', (req, res, next) => {
  try {
    const id = uuidSchema.parse(req.params.id);
    const db = getDb();

    const existing = db
      .prepare(
        `SELECT ta.id, ta.team_id, ta.attendance_date, ta.workers_present, ta.full_day_count, ta.half_day_count, ta.absent_count,
                ta.day_value, ta.note, ta.marked_by, ta.marked_at, ta.updated_at, t.name AS team_name
         FROM team_attendance ta
         JOIN teams t ON t.id = ta.team_id
         WHERE ta.id = ?`
      )
      .get(id) as (AttendanceRowSnapshot & { team_name: string }) | undefined;

    if (!existing) {
      throw new AppError(404, 'ATTENDANCE_NOT_FOUND', 'Attendance record not found.');
    }

    const nowIso = new Date().toISOString();
    const undoSummary = `Removed ${existing.team_name} (${existing.workers_present} members on ${existing.attendance_date})`;

    const undoActionId = withTransaction(db, () => {
      db.prepare(`DELETE FROM team_attendance WHERE id = ?`).run(id);
      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'DELETE_ATTENDANCE',
        summary: undoSummary,
        payload: {
          kind: 'restore_attendance',
          teamName: existing.team_name,
          row: {
            id: existing.id,
            team_id: existing.team_id,
            attendance_date: existing.attendance_date,
            workers_present: existing.workers_present,
            full_day_count: existing.full_day_count,
            half_day_count: existing.half_day_count,
            absent_count: existing.absent_count,
            day_value: existing.day_value,
            note: existing.note,
            marked_by: existing.marked_by,
            marked_at: existing.marked_at,
            updated_at: existing.updated_at,
          },
        },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'DELETE_ATTENDANCE',
      entityType: 'team_attendance',
      entityId: id,
      metadata: {
        teamId: existing.team_id,
        teamName: existing.team_name,
        attendanceDate: existing.attendance_date,
        workersPresent: existing.workers_present,
      },
    });

    broadcastLiveEvent({
      type: 'attendance_updated',
      teamId: existing.team_id,
      teamName: existing.team_name,
      attendanceDate: existing.attendance_date,
      markedByName: req.user!.fullName,
      timestamp: nowIso,
    });
    syncDailyAutoBackup();

    res.json({ deleted: true, id, undoActionId, undoSummary });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to remove attendance record.'));
  }
});

// -----------------------------------------------------------------------------
// 4. WORK DURATION OVERRIDE (Full 1.0 / Half 0.5 toggle + Audit Log + Live SSE)
// -----------------------------------------------------------------------------
adminRouter.patch('/sessions/duration', (req, res, next) => {
  try {
    const body = updateSessionDurationSchema.parse(req.body);
    const db = getDb();

    const team = db
      .prepare(`SELECT id, name FROM teams WHERE id = ?`)
      .get(body.teamId) as { id: string; name: string } | undefined;
    if (!team) throw new AppError(404, 'TEAM_NOT_FOUND', 'Team not found.');

    const existing = db
      .prepare(
        `SELECT id, team_id, attendance_date, workers_present, full_day_count, half_day_count, day_value, note, marked_by, marked_at, updated_at
         FROM team_attendance
         WHERE team_id = ? AND attendance_date = ?`
      )
      .get(body.teamId, body.sessionDate) as AttendanceRowSnapshot | undefined;

    if (!existing) {
      throw new AppError(
        404,
        'ATTENDANCE_NOT_FOUND',
        'No attendance entry exists for this team and date yet.'
      );
    }

    const previousDayValue = Number(existing.day_value);
    const nowIso = new Date().toISOString();
    const totalWorkers = Number(existing.workers_present);
    const nextFull = body.dayValue === 0.5 ? 0 : totalWorkers;
    const nextHalf = body.dayValue === 0.5 ? totalWorkers : 0;
    const undoSummary = `Changed ${team.name} to ${body.dayValue === 0.5 ? 'Half Day' : 'Full Day'}`;

    const undoActionId = withTransaction(db, () => {
      db.prepare(
        `UPDATE team_attendance SET day_value = ?, full_day_count = ?, half_day_count = ?, updated_at = ? WHERE id = ?`
      ).run(body.dayValue, nextFull, nextHalf, nowIso, existing.id);

      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'UPDATE_SESSION_DURATION',
        summary: undoSummary,
        payload: {
          kind: 'restore_attendance',
          row: existing,
          teamName: team.name,
        },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'UPDATE_SESSION_DURATION',
      entityType: 'team_attendance',
      entityId: existing.id,
      metadata: {
        teamId: body.teamId,
        teamName: team.name,
        sessionDate: body.sessionDate,
        previousDayValue,
        newDayValue: body.dayValue,
      },
    });

    broadcastLiveEvent({
      type: 'attendance_updated',
      teamId: body.teamId,
      teamName: team.name,
      workersPresent: Number(existing.workers_present),
      attendanceDate: body.sessionDate,
      markedByName: req.user!.fullName,
      timestamp: nowIso,
    });
    syncDailyAutoBackup();

    res.json({
      id: existing.id,
      teamId: body.teamId,
      sessionDate: body.sessionDate,
      dayValue: body.dayValue,
      updatedAt: nowIso,
      undoActionId,
      undoSummary,
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to update work duration.'));
  }
});

// -----------------------------------------------------------------------------
// 5. DEPARTMENTS CRUD
// -----------------------------------------------------------------------------
adminRouter.get('/departments', (_req, res, next) => {
  try {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT d.id, d.name, d.created_at, COUNT(t.id) AS team_count
         FROM departments d
         LEFT JOIN teams t ON t.department_id = d.id
         GROUP BY d.id
         ORDER BY d.name ASC`
      )
      .all() as Array<{ id: string; name: string; created_at: string; team_count: number }>;

    res.json({
      departments: rows.map((d) => ({
        id: d.id,
        name: d.name,
        teamCount: Number(d.team_count),
        createdAt: d.created_at,
      })),
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to load departments.'));
  }
});

adminRouter.post('/departments', (req, res, next) => {
  try {
    const body = departmentBodySchema.parse(req.body);
    const db = getDb();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    const undoSummary = `Added department "${body.name}"`;
    const undoActionId = withTransaction(db, () => {
      db.prepare(`INSERT INTO departments (id, name, created_at) VALUES (?, ?, ?)`).run(
        id,
        body.name,
        createdAt
      );
      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'CREATE_DEPARTMENT',
        summary: undoSummary,
        payload: { kind: 'delete_department', id, name: body.name },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'CREATE_DEPARTMENT',
      entityType: 'department',
      entityId: id,
      metadata: { name: body.name },
    });

    broadcastLiveEvent({ type: 'team_changed', timestamp: createdAt });
    syncDailyAutoBackup();

    res.status(201).json({ id, name: body.name, teamCount: 0, createdAt, undoActionId, undoSummary });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to create department.'));
  }
});

adminRouter.patch('/departments/:id', (req, res, next) => {
  try {
    const id = uuidSchema.parse(req.params.id);
    const body = departmentBodySchema.parse(req.body);
    const db = getDb();

    const existing = db
      .prepare(`SELECT id, name, created_at FROM departments WHERE id = ?`)
      .get(id) as { id: string; name: string; created_at: string } | undefined;
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Department not found.');

    const undoSummary = `Renamed department "${existing.name}" to "${body.name}"`;
    const undoActionId = withTransaction(db, () => {
      db.prepare(`UPDATE departments SET name = ? WHERE id = ?`).run(body.name, id);
      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'UPDATE_DEPARTMENT',
        summary: undoSummary,
        payload: { kind: 'restore_department', row: existing },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'UPDATE_DEPARTMENT',
      entityType: 'department',
      entityId: id,
      metadata: { name: body.name },
    });

    broadcastLiveEvent({ type: 'team_changed', timestamp: new Date().toISOString() });
    syncDailyAutoBackup();

    res.json({ id, name: body.name, createdAt: existing.created_at, undoActionId, undoSummary });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to update department.'));
  }
});

adminRouter.delete('/departments/:id', (req, res, next) => {
  try {
    const id = uuidSchema.parse(req.params.id);
    const db = getDb();
    const existing = db.prepare(`SELECT id, name, created_at FROM departments WHERE id = ?`).get(id) as
      | { id: string; name: string; created_at: string }
      | undefined;
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Group not found.');

    const childTeams = db
      .prepare(`SELECT * FROM teams WHERE department_id = ?`)
      .all(id) as unknown as TeamSnapshot[];

    const childTeamIds = childTeams.map((t) => t.id);
    const childAttendance: AttendanceRowSnapshot[] =
      childTeamIds.length > 0
        ? (db
            .prepare(
              `SELECT id, team_id, attendance_date, workers_present, full_day_count, half_day_count, absent_count, day_value, note, marked_by, marked_at, updated_at
               FROM team_attendance
               WHERE team_id IN (${childTeamIds.map(() => '?').join(', ')})`
            )
            .all(...childTeamIds) as unknown as AttendanceRowSnapshot[])
        : [];

    const childAssignments: HeadAssignmentSnapshot[] =
      childTeamIds.length > 0
        ? (db
            .prepare(
              `SELECT id, user_id, team_id, assigned_at
               FROM team_heads
               WHERE team_id IN (${childTeamIds.map(() => '?').join(', ')})`
            )
            .all(...childTeamIds) as unknown as HeadAssignmentSnapshot[])
        : [];

    const undoSummary =
      childTeams.length > 0
        ? `Deleted group "${existing.name}" (${childTeams.length} team${childTeams.length === 1 ? '' : 's'})`
        : `Deleted group "${existing.name}"`;

    const undoActionId = withTransaction(db, () => {
      if (childTeamIds.length > 0) {
        const placeholders = childTeamIds.map(() => '?').join(', ');
        db.prepare(`DELETE FROM team_attendance WHERE team_id IN (${placeholders})`).run(...childTeamIds);
        db.prepare(`DELETE FROM team_heads WHERE team_id IN (${placeholders})`).run(...childTeamIds);
        db.prepare(`DELETE FROM teams WHERE department_id = ?`).run(id);
      }
      db.prepare(`DELETE FROM departments WHERE id = ?`).run(id);

      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'DELETE_DEPARTMENT',
        summary: undoSummary,
        payload: {
          kind: 'restore_department_bundle',
          department: existing,
          teams: childTeams,
          attendance: childAttendance,
          assignments: childAssignments,
        },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'DELETE_DEPARTMENT',
      entityType: 'department',
      entityId: id,
      metadata: { name: existing.name, deletedTeamsCount: childTeams.length },
    });

    broadcastLiveEvent({ type: 'team_changed', timestamp: new Date().toISOString() });
    syncDailyAutoBackup();

    res.json({ deleted: true, id, undoActionId, undoSummary });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to delete group.'));
  }
});

// -----------------------------------------------------------------------------
// 6. TEAMS CRUD
// -----------------------------------------------------------------------------
adminRouter.get('/teams', (req, res, next) => {
  try {
    const departmentId =
      typeof req.query.departmentId === 'string' && req.query.departmentId
        ? uuidSchema.parse(req.query.departmentId)
        : undefined;
    const onlyActive = req.query.onlyActive === 'true';

    const db = getDb();
    const teams = fetchTeamsWithDepartments({ departmentId, onlyActive });

    const headCounts = new Map<string, number>();
    for (const row of db
      .prepare(`SELECT team_id, COUNT(*) AS cnt FROM team_heads GROUP BY team_id`)
      .all() as Array<{ team_id: string; cnt: number }>) {
      headCounts.set(row.team_id, Number(row.cnt));
    }

    res.json({
      teams: teams.map((t) => ({
        ...t,
        headCount: headCounts.get(t.id) ?? 0,
      })),
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to load teams.'));
  }
});

adminRouter.post('/teams', (req, res, next) => {
  try {
    const body = createTeamSchema.parse(req.body);
    const db = getDb();
    const dept = db
      .prepare(`SELECT id, name FROM departments WHERE id = ?`)
      .get(body.departmentId) as { id: string; name: string } | undefined;
    if (!dept) throw new AppError(400, 'INVALID_DEPARTMENT', 'Department not found.');

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    const undoSummary = `Added team "${body.name}"`;
    const undoActionId = withTransaction(db, () => {
      db.prepare(
        `INSERT INTO teams (id, department_id, name, total_strength, is_active, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(id, body.departmentId, body.name, body.totalStrength, body.isActive ? 1 : 0, createdAt);

      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'CREATE_TEAM',
        summary: undoSummary,
        payload: { kind: 'delete_team', id, name: body.name },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'CREATE_TEAM',
      entityType: 'team',
      entityId: id,
      metadata: {
        name: body.name,
        departmentId: body.departmentId,
        totalStrength: body.totalStrength,
        isActive: body.isActive,
      },
    });

    broadcastLiveEvent({ type: 'team_changed', teamId: id, teamName: body.name, timestamp: createdAt });
    syncDailyAutoBackup();

    res.status(201).json({
      id,
      name: body.name,
      departmentId: body.departmentId,
      departmentName: dept.name,
      totalStrength: body.totalStrength,
      isActive: body.isActive,
      createdAt,
      undoActionId,
      undoSummary,
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to create team.'));
  }
});

adminRouter.patch('/teams/:id', (req, res, next) => {
  try {
    const id = uuidSchema.parse(req.params.id);
    const body = updateTeamSchema.parse(req.body);
    const db = getDb();

    const current = db.prepare(`SELECT * FROM teams WHERE id = ?`).get(id) as
      | {
          id: string;
          department_id: string;
          name: string;
          total_strength: number;
          is_active: number;
          created_at: string;
        }
      | undefined;

    if (!current) throw new AppError(404, 'NOT_FOUND', 'Team not found.');

    const nextDeptId = body.departmentId ?? current.department_id;
    if (body.departmentId && body.departmentId !== current.department_id) {
      const deptExists = db
        .prepare(`SELECT id FROM departments WHERE id = ?`)
        .get(body.departmentId) as { id: string } | undefined;
      if (!deptExists) {
        throw new AppError(400, 'INVALID_DEPARTMENT', 'Selected group does not exist.');
      }
    }
    const nextName = body.name ?? current.name;
    const nextStrength = body.totalStrength ?? current.total_strength;
    const nextActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : current.is_active;

    const undoSummary = `Updated team "${nextName}"`;
    const undoActionId = withTransaction(db, () => {
      db.prepare(
        `UPDATE teams SET department_id = ?, name = ?, total_strength = ?, is_active = ? WHERE id = ?`
      ).run(nextDeptId, nextName, nextStrength, nextActive, id);

      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'UPDATE_TEAM',
        summary: undoSummary,
        payload: { kind: 'restore_team', row: current },
      });
    });

    const dept = db.prepare(`SELECT name FROM departments WHERE id = ?`).get(nextDeptId) as
      | { name: string }
      | undefined;

    writeAuditLog({
      actorId: req.user!.id,
      action: 'UPDATE_TEAM',
      entityType: 'team',
      entityId: id,
      metadata: { updates: body, name: nextName },
    });

    broadcastLiveEvent({
      type: 'team_changed',
      teamId: id,
      teamName: nextName,
      timestamp: new Date().toISOString(),
    });
    syncDailyAutoBackup();

    res.json({
      id,
      name: nextName,
      departmentId: nextDeptId,
      departmentName: dept?.name ?? '',
      totalStrength: nextStrength,
      isActive: nextActive === 1,
      createdAt: current.created_at,
      undoActionId,
      undoSummary,
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to update team.'));
  }
});

adminRouter.delete('/teams/:id', (req, res, next) => {
  try {
    const id = uuidSchema.parse(req.params.id);
    const db = getDb();
    const existing = db.prepare(`SELECT * FROM teams WHERE id = ?`).get(id) as
      | TeamSnapshot
      | undefined;
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Team not found.');

    const teamAttendance = db
      .prepare(
        `SELECT id, team_id, attendance_date, workers_present, full_day_count, half_day_count, absent_count, day_value, note, marked_by, marked_at, updated_at
         FROM team_attendance
         WHERE team_id = ?`
      )
      .all(id) as unknown as AttendanceRowSnapshot[];

    const teamAssignments = db
      .prepare(`SELECT id, user_id, team_id, assigned_at FROM team_heads WHERE team_id = ?`)
      .all(id) as unknown as HeadAssignmentSnapshot[];

    const undoSummary = `Deleted team "${existing.name}"`;
    const undoActionId = withTransaction(db, () => {
      db.prepare(`DELETE FROM team_attendance WHERE team_id = ?`).run(id);
      db.prepare(`DELETE FROM team_heads WHERE team_id = ?`).run(id);
      db.prepare(`DELETE FROM teams WHERE id = ?`).run(id);
      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'DELETE_TEAM',
        summary: undoSummary,
        payload: {
          kind: 'restore_team_bundle',
          team: existing,
          attendance: teamAttendance,
          assignments: teamAssignments,
        },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'DELETE_TEAM',
      entityType: 'team',
      entityId: id,
      metadata: { name: existing.name, removedAttendanceCount: teamAttendance.length },
    });

    broadcastLiveEvent({
      type: 'team_changed',
      teamId: id,
      teamName: existing.name,
      timestamp: new Date().toISOString(),
    });
    syncDailyAutoBackup();

    res.json({ deleted: true, id, undoActionId, undoSummary });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to delete team.'));
  }
});

// -----------------------------------------------------------------------------
// 7. TEAM HEADS CRUD
// -----------------------------------------------------------------------------
adminRouter.get('/heads', (_req, res, next) => {
  try {
    const db = getDb();
    const headUsers = db
      .prepare(
        `SELECT id, full_name, email, phone, created_at
         FROM users
         WHERE role = 'team_head'
         ORDER BY full_name ASC`
      )
      .all() as Array<{
      id: string;
      full_name: string;
      email: string;
      phone: string | null;
      created_at: string;
    }>;

    const assignRows = db
      .prepare(
        `SELECT th.id, th.user_id, th.team_id, th.assigned_at, t.name AS team_name, d.name AS department_name
         FROM team_heads th
         JOIN teams t ON t.id = th.team_id
         JOIN departments d ON d.id = t.department_id`
      )
      .all() as Array<{
      id: string;
      user_id: string;
      team_id: string;
      assigned_at: string;
      team_name: string;
      department_name: string;
    }>;

    const byUser = new Map<
      string,
      Array<{ id: string; teamId: string; teamName: string; departmentName: string; assignedAt: string }>
    >();

    for (const a of assignRows) {
      const list = byUser.get(a.user_id) ?? [];
      list.push({
        id: a.id,
        teamId: a.team_id,
        teamName: a.team_name,
        departmentName: a.department_name,
        assignedAt: a.assigned_at,
      });
      byUser.set(a.user_id, list);
    }

    res.json({
      heads: headUsers.map((u) => ({
        id: u.id,
        fullName: u.full_name,
        createdAt: u.created_at,
        teams: byUser.get(u.id) ?? [],
      })),
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to load team heads.'));
  }
});

adminRouter.post('/heads', (req, res, next) => {
  try {
    const body = createHeadSchema.parse(req.body);
    const db = getDb();
    const uniqueTeamIds = [...new Set(body.teamIds)];

    const internalKey = `head.${crypto.randomBytes(8).toString('hex')}@internal.local`;
    const internalSecret = crypto.randomBytes(12).toString('hex');

    const userId = withTransaction(db, () => {
      const found = db
        .prepare(`SELECT id FROM teams WHERE id IN (${uniqueTeamIds.map(() => '?').join(', ')})`)
        .all(...uniqueTeamIds) as Array<{ id: string }>;
      if (found.length !== uniqueTeamIds.length) {
        throw new AppError(400, 'INVALID_TEAM_ID', 'One or more selected teams do not exist.');
      }

      const id = crypto.randomUUID();
      db.prepare(
        `INSERT INTO users (id, email, password_hash, role, full_name, phone)
         VALUES (?, ?, ?, 'team_head', ?, NULL)`
      ).run(id, internalKey, hashPassword(internalSecret), body.fullName);

      const insertAssign = db.prepare(
        `INSERT OR IGNORE INTO team_heads (id, user_id, team_id) VALUES (?, ?, ?)`
      );
      for (const teamId of uniqueTeamIds) {
        insertAssign.run(crypto.randomUUID(), id, teamId);
      }

      return id;
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'CREATE_TEAM_HEAD',
      entityType: 'team_head',
      entityId: userId,
      metadata: {
        fullName: body.fullName,
        teamIds: uniqueTeamIds,
      },
    });

    broadcastLiveEvent({ type: 'team_changed', timestamp: new Date().toISOString() });
    syncDailyAutoBackup();

    res.status(201).json({
      id: userId,
      fullName: body.fullName,
      teamIds: uniqueTeamIds,
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to create team head.'));
  }
});

adminRouter.patch('/heads/:id', (req, res, next) => {
  try {
    const id = uuidSchema.parse(req.params.id);
    const body = updateHeadSchema.parse(req.body);
    const db = getDb();

    const head = db
      .prepare(`SELECT id, role, full_name, phone FROM users WHERE id = ?`)
      .get(id) as { id: string; role: string; full_name: string; phone: string | null } | undefined;

    if (!head || head.role !== 'team_head') {
      throw new AppError(404, 'HEAD_NOT_FOUND', 'Team head not found.');
    }

    const previousAssignments = db
      .prepare(`SELECT id, user_id, team_id, assigned_at FROM team_heads WHERE user_id = ?`)
      .all(id) as unknown as HeadAssignmentSnapshot[];

    const undoSummary = `Updated Team Head "${body.fullName ?? head.full_name}"`;
    const undoActionId = withTransaction(db, () => {
      const nextName = body.fullName ?? head.full_name;
      db.prepare(`UPDATE users SET full_name = ?, phone = NULL WHERE id = ?`).run(nextName, id);

      if (body.teamIds) {
        const uniqueTeamIds = [...new Set(body.teamIds)];
        const foundTeams = db
          .prepare(`SELECT id FROM teams WHERE id IN (${uniqueTeamIds.map(() => '?').join(', ')})`)
          .all(...uniqueTeamIds) as Array<{ id: string }>;
        if (foundTeams.length !== uniqueTeamIds.length) {
          throw new AppError(400, 'INVALID_TEAM_ID', 'One or more selected teams do not exist.');
        }
        db.prepare(`DELETE FROM team_heads WHERE user_id = ?`).run(id);
        const ins = db.prepare(
          `INSERT INTO team_heads (id, user_id, team_id) VALUES (?, ?, ?)`
        );
        for (const teamId of uniqueTeamIds) {
          ins.run(crypto.randomUUID(), id, teamId);
        }
      }

      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'UPDATE_TEAM_HEAD',
        summary: undoSummary,
        payload: {
          kind: 'restore_head',
          userId: head.id,
          fullName: head.full_name,
          phone: head.phone,
          assignments: previousAssignments,
        },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'UPDATE_TEAM_HEAD',
      entityType: 'team_head',
      entityId: id,
      metadata: { fullName: body.fullName ?? head.full_name, teamIds: body.teamIds },
    });

    broadcastLiveEvent({ type: 'team_changed', timestamp: new Date().toISOString() });
    syncDailyAutoBackup();

    res.json({ updated: true, id, undoActionId, undoSummary });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to update team head.'));
  }
});

adminRouter.delete('/heads/:id', (req, res, next) => {
  try {
    const id = uuidSchema.parse(req.params.id);
    const db = getDb();

    const head = db
      .prepare(`SELECT id, email, password_hash, role, full_name, phone, created_at FROM users WHERE id = ?`)
      .get(id) as HeadUserSnapshot | undefined;

    if (!head || head.role !== 'team_head') {
      throw new AppError(404, 'HEAD_NOT_FOUND', 'Team head not found.');
    }

    const previousAssignments = db
      .prepare(`SELECT id, user_id, team_id, assigned_at FROM team_heads WHERE user_id = ?`)
      .all(id) as unknown as HeadAssignmentSnapshot[];

    const unassignOnly = req.query.unassignOnly === 'true';
    const undoSummary = unassignOnly
      ? `Unassigned Team Head "${head.full_name}"`
      : `Deleted Team Head "${head.full_name}"`;

    const undoActionId = withTransaction(db, () => {
      db.prepare(`DELETE FROM team_heads WHERE user_id = ?`).run(id);
      if (unassignOnly) {
        return recordUndoAction(db, {
          actorId: req.user!.id,
          actionType: 'UNASSIGN_TEAM_HEAD',
          summary: undoSummary,
          payload: {
            kind: 'restore_head',
            userId: head.id,
            fullName: head.full_name,
            phone: head.phone,
            assignments: previousAssignments,
          },
        });
      }
      db.prepare(`DELETE FROM users WHERE id = ?`).run(id);
      return recordUndoAction(db, {
        actorId: req.user!.id,
        actionType: 'DELETE_TEAM_HEAD',
        summary: undoSummary,
        payload: {
          kind: 'restore_head_account',
          user: head,
          assignments: previousAssignments,
        },
      });
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: unassignOnly ? 'UNASSIGN_TEAM_HEAD' : 'DELETE_TEAM_HEAD',
      entityType: 'team_head',
      entityId: id,
      metadata: { fullName: head.full_name },
    });

    broadcastLiveEvent({ type: 'team_changed', timestamp: new Date().toISOString() });
    syncDailyAutoBackup();

    res.json({ deleted: true, id, undoActionId, undoSummary });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to delete team head.'));
  }
});

// -----------------------------------------------------------------------------
// 8. DAILY PNG REPORT PAYLOAD
// -----------------------------------------------------------------------------
adminRouter.get('/reports/daily', (req, res, next) => {
  try {
    const settings = loadAppSettings();
    const today = getServerToday(settings.timezone);
    const date =
      typeof req.query.date === 'string' && req.query.date
        ? isoDateSchema.parse(req.query.date)
        : today;

    const activeTeams = fetchTeamsWithDepartments({ onlyActive: true });
    const entries = fetchTeamAttendanceEntries({ toDate: date });
    const summaries = computeTeamSummaries(activeTeams, entries, date);

    // Show ONLY teams with members present on the public Share Report (never expose 0-present/all-absent teams)
    const markedSummaries = summaries.filter((s) => Boolean(s.todayMarkedAt) && s.presentToday > 0);

    const totalPresent = markedSummaries.reduce((sum, s) => sum + s.presentToday, 0);
    const totalFullDay = markedSummaries.reduce((sum, s) => sum + s.todayFullDayCount, 0);
    const totalHalfDay = markedSummaries.reduce((sum, s) => sum + s.todayHalfDayCount, 0);
    const totalAbsent = markedSummaries.reduce((sum, s) => sum + s.todayAbsentCount, 0);
    const totalStrength = markedSummaries.reduce((sum, s) => sum + s.totalStrength, 0);
    const activeTeamsWorking = markedSummaries.filter((s) => s.presentToday > 0).length;
    const totalPersonDaysCumulative = summaries.reduce((sum, s) => sum + s.personDays, 0);

    res.json({
      siteName: settings.site_name,
      date,
      timezone: settings.timezone,
      generatedAt: new Date().toISOString(),
      summary: {
        totalPresent,
        totalFullDay,
        totalHalfDay,
        totalAbsent,
        totalStrength,
        overallPercent: totalStrength > 0 ? Math.round((totalPresent / totalStrength) * 100) : 0,
        activeTeamsWorking,
        totalActiveTeams: activeTeams.length,
        totalPersonDaysCumulative,
      },
      teams: markedSummaries.map((s) => ({
        teamId: s.teamId,
        teamName: s.teamName,
        departmentName: s.departmentName,
        presentToday: s.presentToday,
        fullDayToday: s.todayFullDayCount,
        halfDayToday: s.todayHalfDayCount,
        absentToday: s.todayAbsentCount,
        markedAt: s.todayMarkedAt,
        totalStrength: s.totalStrength,
        attendancePercent: s.attendancePercent,
        todayDayValue: s.todayDayValue,
        workDurationDays: s.workDurationDays,
        workDurationLabel: formatWorkDuration(s.workDurationDays),
        personDays: s.personDays,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// -----------------------------------------------------------------------------
// 9. SETTINGS & AUDIT LOGS
// -----------------------------------------------------------------------------
adminRouter.get('/settings', (_req, res) => {
  const creds = loadPortalCredentials();
  res.json({ settings: loadAppSettings(), portalUsername: creds.username });
});

adminRouter.patch('/credentials', (req, res, next) => {
  try {
    const body = updateCredentialsSchema.parse(req.body ?? {});
    const updated = savePortalCredentials({
      username: body.username,
      newPassword: body.newPassword || undefined,
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'UPDATE_CREDENTIALS',
      entityType: 'app_settings',
      entityId: 'portal_credentials',
      metadata: {
        username: updated.username,
        passwordChanged: updated.passwordChanged,
      },
    });
    syncDailyAutoBackup();

    res.json({
      updated: true,
      username: updated.username,
      passwordChanged: updated.passwordChanged,
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to update login details.'));
  }
});

adminRouter.patch('/settings', (req, res, next) => {
  try {
    const body = updateSettingsSchema.parse(req.body);
    const db = getDb();
    const nowIso = new Date().toISOString();

    const entries: Array<{ key: string; value: unknown }> = [];
    if (body.site_name !== undefined) entries.push({ key: 'site_name', value: body.site_name });
    if (body.default_day_value !== undefined) {
      entries.push({ key: 'default_day_value', value: body.default_day_value === 0.5 ? 0.5 : 1.0 });
    }
    if (body.timezone !== undefined) {
      entries.push({ key: 'timezone', value: normalizeTimezone(body.timezone) });
    }

    const upsert = db.prepare(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
    );

    withTransaction(db, () => {
      for (const e of entries) {
        upsert.run(e.key, JSON.stringify(e.value), nowIso);
      }
    });

    writeAuditLog({
      actorId: req.user!.id,
      action: 'UPDATE_SETTINGS',
      entityType: 'app_settings',
      entityId: entries.map((e) => e.key).join(','),
      metadata: Object.fromEntries(entries.map((e) => [e.key, e.value])),
    });

    syncDailyAutoBackup();

    res.json({ settings: loadAppSettings() });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to save settings.'));
  }
});

adminRouter.get('/audit-logs', (req, res, next) => {
  try {
    const limitRaw = Number(req.query.limit ?? 50);
    const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.floor(limitRaw))) : 50;
    const entityType =
      typeof req.query.entityType === 'string' && req.query.entityType.trim()
        ? req.query.entityType.trim()
        : undefined;

    const db = getDb();
    const sql = `
      SELECT
        al.id, al.actor_id, al.action, al.entity_type, al.entity_id, al.metadata_json, al.created_at,
        u.full_name AS actor_name, u.role AS actor_role
      FROM audit_logs al
      LEFT JOIN users u ON u.id = al.actor_id
      ${entityType ? 'WHERE al.entity_type = ?' : ''}
      ORDER BY al.created_at DESC
      LIMIT ?
    `;

    const rows = (
      entityType ? db.prepare(sql).all(entityType, limit) : db.prepare(sql).all(limit)
    ) as Array<{
      id: string;
      actor_id: string | null;
      action: string;
      entity_type: string;
      entity_id: string | null;
      metadata_json: string;
      created_at: string;
      actor_name: string | null;
      actor_role: string | null;
    }>;

    res.json({
      logs: rows.map((r) => {
        let metadata: Record<string, unknown> = {};
        try {
          metadata = JSON.parse(r.metadata_json) as Record<string, unknown>;
        } catch {
          metadata = {};
        }
        return {
          id: r.id,
          actorId: r.actor_id,
          actorName: r.actor_name ?? 'System',
          actorRole: r.actor_role ?? 'system',
          action: r.action,
          entityType: r.entity_type,
          entityId: r.entity_id,
          metadata,
          createdAt: r.created_at,
        };
      }),
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to load audit logs.'));
  }
});

adminRouter.delete('/audit-logs', (_req, res, next) => {
  try {
    const db = getDb();
    const info = db.prepare(`DELETE FROM audit_logs`).run();
    res.json({ deleted: true, clearedCount: Number(info.changes ?? 0) });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to clear activity history.'));
  }
});

// -----------------------------------------------------------------------------
// 9. PERMANENT DATA STORAGE, BACKUP & RESTORE
// -----------------------------------------------------------------------------
adminRouter.get('/storage', (_req, res, next) => {
  try {
    res.json(getStorageOverview());
  } catch (err) {
    next(mapDatabaseError(err, 'Unable to read permanent storage status.'));
  }
});

adminRouter.post('/storage/backup', (req, res, next) => {
  try {
    const backup = writeDiskBackup('manual');
    writeAuditLog({
      actorId: req.user!.id,
      action: 'CREATE_BACKUP',
      entityType: 'storage',
      entityId: backup?.fileName ?? null,
      metadata: backup ? { fileName: backup.fileName, sizeBytes: backup.sizeBytes } : {},
    });
    res.status(201).json({
      backup,
      storage: getStorageOverview(),
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to create permanent backup.'));
  }
});

adminRouter.get('/storage/export', (_req, res, next) => {
  try {
    const payload = buildPermanentBackupPayload();
    res.json(payload);
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to export backup data.'));
  }
});

adminRouter.get('/storage/export-excel', async (_req, res, next) => {
  try {
    const settings = loadAppSettings();
    const todayIso = getServerToday(settings.timezone);
    const buffer = await buildExcelBackupBuffer();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="WorkTrack-Backup-${todayIso}.xlsx"`
    );
    res.send(buffer);
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to generate Excel backup file.'));
  }
});

adminRouter.post('/storage/restore', async (req, res, next) => {
  try {
    const body = (req.body ?? {}) as {
      fileName?: unknown;
      backup?: unknown;
      excelBase64?: unknown;
    };
    let restored;
    if (typeof body.fileName === 'string' && body.fileName.trim()) {
      restored = restoreFromDiskBackupFile(body.fileName.trim());
    } else if (typeof body.excelBase64 === 'string' && body.excelBase64.trim()) {
      const buffer = Buffer.from(body.excelBase64.trim(), 'base64');
      const parsedPayload = await parseExcelBackupBuffer(buffer);
      restored = restorePermanentBackup(parsedPayload);
    } else if (body.backup && typeof body.backup === 'object') {
      restored = restorePermanentBackup(body.backup);
    } else {
      throw new AppError(
        400,
        'INVALID_RESTORE_REQUEST',
        'Provide an Excel (.xlsx) backup file or select a saved backup to restore.'
      );
    }

    const nowIso = new Date().toISOString();
    writeAuditLog({
      actorId: req.user!.id,
      action: 'RESTORE_BACKUP',
      entityType: 'storage',
      entityId: typeof body.fileName === 'string' ? body.fileName : 'uploaded-backup',
      metadata: restored,
    });

    broadcastLiveEvent({
      type: 'attendance_updated',
      markedByName: req.user!.fullName,
      timestamp: nowIso,
    });

    res.json({
      restored,
      storage: getStorageOverview(),
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to restore backup.'));
  }
});

adminRouter.post('/storage/reset', (req, res, next) => {
  try {
    const rawMode = (req.body as { mode?: unknown } | undefined)?.mode;
    const mode =
      rawMode === 'heads_only' || rawMode === 'keep_backup' || rawMode === 'all'
        ? rawMode
        : 'all';
    resetWorkspaceData(mode);
    broadcastLiveEvent({
      type: 'team_changed',
      timestamp: new Date().toISOString(),
    });
    res.json({
      reset: true,
      mode,
      storage: getStorageOverview(),
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to clear workspace data.'));
  }
});
