import crypto from 'node:crypto';
import { Router } from 'express';
import { getDb, withTransaction } from '../db/database.js';
import { writeAuditLog } from '../lib/audit.js';
import { getServerToday } from '../lib/dates.js';
import { AppError, mapDatabaseError } from '../lib/errors.js';
import { broadcastLiveEvent } from '../lib/liveEvents.js';
import { syncDailyAutoBackup } from '../lib/storage.js';
import {
  computeTeamDayRows,
  computeTeamSummaries,
  resolveAttendanceCounts,
} from '../lib/metrics.js';
import {
  fetchTeamAttendanceEntries,
  fetchTeamsWithDepartments,
  loadAppSettings,
} from '../lib/queries.js';
import { isoDateSchema, markAttendanceSchema, uuidSchema } from '../lib/validation.js';
import { requireAuth, requireHead } from '../middleware/auth.js';

export const headRouter = Router();

headRouter.use(requireAuth, requireHead);

function resolveScopedTeamIds(assignedTeamIds: string[], requestedTeamId?: string): string[] {
  if (assignedTeamIds.length === 0) return [];
  if (!requestedTeamId) return assignedTeamIds;
  if (!assignedTeamIds.includes(requestedTeamId)) {
    throw new AppError(403, 'FORBIDDEN_TEAM', 'You do not have access to this team.');
  }
  return [requestedTeamId];
}

/**
 * GET /api/head/dashboard?date=&teamId=
 * Strict team isolation: returns ONLY the Team Head's assigned team(s) and metrics.
 */
headRouter.get('/dashboard', (req, res, next) => {
  try {
    const user = req.user!;
    const settings = loadAppSettings();
    const today = getServerToday(settings.timezone);
    const date =
      typeof req.query.date === 'string' && req.query.date
        ? isoDateSchema.parse(req.query.date)
        : today;
    const requestedTeamId =
      typeof req.query.teamId === 'string' && req.query.teamId
        ? uuidSchema.parse(req.query.teamId)
        : undefined;

    const assignedTeams = fetchTeamsWithDepartments({ teamIds: user.assignedTeamIds });
    const scopedIds = resolveScopedTeamIds(user.assignedTeamIds, requestedTeamId);

    if (scopedIds.length === 0) {
      res.json({
        date,
        serverToday: today,
        siteName: settings.site_name,
        timezone: settings.timezone,
        assignedTeams,
        selectedTeamId: null,
        summaries: [],
      });
      return;
    }

    const scopedTeams = assignedTeams.filter((t) => scopedIds.includes(t.id));
    const entries = fetchTeamAttendanceEntries({ teamIds: scopedIds, toDate: date });
    const summaries = computeTeamSummaries(scopedTeams, entries, date);

    res.json({
      date,
      serverToday: today,
      siteName: settings.site_name,
      timezone: settings.timezone,
      assignedTeams,
      selectedTeamId: requestedTeamId ?? (scopedIds.length === 1 ? scopedIds[0] : null),
      summaries,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/head/attendance
 * Team Head marks daily members present for an assigned team — broadcasts live update to Admin Portal.
 */
headRouter.post('/attendance', (req, res, next) => {
  try {
    const user = req.user!;
    const body = markAttendanceSchema.parse(req.body);

    if (!user.assignedTeamIds.includes(body.teamId)) {
      throw new AppError(
        403,
        'FORBIDDEN_TEAM',
        'You can only mark attendance for your assigned team(s).'
      );
    }

    const settings = loadAppSettings();
    const team = fetchTeamsWithDepartments({ teamIds: [body.teamId] })[0];
    if (!team) throw new AppError(404, 'TEAM_NOT_FOUND', 'Assigned team not found.');
    if (!team.isActive) {
      throw new AppError(400, 'TEAM_INACTIVE', 'Cannot mark attendance for an inactive team.');
    }

    const attendanceDate = getServerToday(settings.timezone);
    const nowIso = new Date().toISOString();
    const db = getDb();

    const result = withTransaction(db, () => {
      const existing = db
        .prepare(
          `SELECT id, day_value FROM team_attendance WHERE team_id = ? AND attendance_date = ?`
        )
        .get(team.id, attendanceDate) as { id: string; day_value: number } | undefined;

      const resolved = resolveAttendanceCounts({
        workersPresent: body.workersPresent,
        fullDayCount: body.fullDayCount,
        halfDayCount: body.halfDayCount,
        dayValue: body.dayValue,
        defaultDayValue: existing
          ? Number(existing.day_value) === 0.5
            ? 0.5
            : 1.0
          : settings.default_day_value,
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
          user.id,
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
          user.id,
          nowIso,
          nowIso
        );
      }

      return { attendanceId, ...resolved, absentCount, isUpdate: Boolean(existing) };
    });

    writeAuditLog({
      actorId: user.id,
      action: result.isUpdate ? 'HEAD_UPDATE_ATTENDANCE' : 'HEAD_MARK_ATTENDANCE',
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

    // Push instant real-time update to all open Admin Portal screens
    broadcastLiveEvent({
      type: 'attendance_updated',
      teamId: team.id,
      teamName: team.name,
      workersPresent: result.workersPresent,
      fullDayCount: result.fullDayCount,
      halfDayCount: result.halfDayCount,
      dayValue: result.dayValue,
      attendanceDate,
      markedByName: user.fullName,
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
    });
  } catch (err) {
    next(mapDatabaseError(err, 'Failed to mark attendance.'));
  }
});

/**
 * GET /api/head/history?teamId=&fromDate=&toDate=
 */
headRouter.get('/history', (req, res, next) => {
  try {
    const user = req.user!;
    const requestedTeamId =
      typeof req.query.teamId === 'string' && req.query.teamId
        ? uuidSchema.parse(req.query.teamId)
        : undefined;
    let fromDate =
      typeof req.query.fromDate === 'string' && req.query.fromDate
        ? isoDateSchema.parse(req.query.fromDate)
        : undefined;
    let toDate =
      typeof req.query.toDate === 'string' && req.query.toDate
        ? isoDateSchema.parse(req.query.toDate)
        : undefined;
    if (fromDate && toDate && fromDate > toDate) {
      [fromDate, toDate] = [toDate, fromDate];
    }

    const scopedIds = resolveScopedTeamIds(user.assignedTeamIds, requestedTeamId);
    if (scopedIds.length === 0) {
      res.json({ history: [] });
      return;
    }

    const teams = fetchTeamsWithDepartments({ teamIds: scopedIds });
    const entries = fetchTeamAttendanceEntries({ teamIds: scopedIds, fromDate, toDate });
    const history = computeTeamDayRows(new Map(teams.map((t) => [t.id, t])), entries);

    res.json({ history });
  } catch (err) {
    next(err);
  }
});
