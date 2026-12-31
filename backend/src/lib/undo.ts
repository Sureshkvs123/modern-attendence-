import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getDb, withTransaction } from '../db/database.js';
import { AppError } from './errors.js';

export interface AttendanceRowSnapshot {
  id: string;
  team_id: string;
  attendance_date: string;
  workers_present: number;
  full_day_count: number;
  half_day_count: number;
  absent_count?: number;
  day_value: number;
  note: string | null;
  marked_by: string | null;
  marked_at: string;
  updated_at: string;
}

export interface DepartmentSnapshot {
  id: string;
  name: string;
  created_at: string;
}

export interface TeamSnapshot {
  id: string;
  department_id: string;
  name: string;
  total_strength: number;
  is_active: number;
  created_at: string;
}

export interface HeadAssignmentSnapshot {
  id: string;
  user_id: string;
  team_id: string;
  assigned_at: string;
}

export interface HeadUserSnapshot {
  id: string;
  email: string;
  password_hash: string;
  role: string;
  full_name: string;
  phone: string | null;
  created_at: string;
}

export type UndoPayload =
  | { kind: 'delete_attendance'; attendanceId: string; teamName: string; attendanceDate: string }
  | { kind: 'restore_attendance'; row: AttendanceRowSnapshot; teamName: string }
  | { kind: 'delete_department'; id: string; name: string }
  | { kind: 'restore_department'; row: DepartmentSnapshot }
  | {
      kind: 'restore_department_bundle';
      department: DepartmentSnapshot;
      teams: TeamSnapshot[];
      attendance: AttendanceRowSnapshot[];
      assignments: HeadAssignmentSnapshot[];
    }
  | { kind: 'delete_team'; id: string; name: string }
  | { kind: 'restore_team'; row: TeamSnapshot }
  | {
      kind: 'restore_team_bundle';
      team: TeamSnapshot;
      attendance: AttendanceRowSnapshot[];
      assignments: HeadAssignmentSnapshot[];
    }
  | {
      kind: 'restore_head';
      userId: string;
      fullName: string;
      phone: string | null;
      assignments: HeadAssignmentSnapshot[];
    }
  | {
      kind: 'restore_head_account';
      user: HeadUserSnapshot;
      assignments: HeadAssignmentSnapshot[];
    };

export interface UndoStackItem {
  id: string;
  actionType: string;
  summary: string;
  createdAt: string;
}

/**
 * Pushes an undoable Admin action onto the persistent SQLite stack (keeps latest 40).
 */
export function recordUndoAction(
  db: DatabaseSync,
  params: {
    actorId: string;
    actionType: string;
    summary: string;
    payload: UndoPayload;
  }
): string {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO admin_undo_actions (id, actor_id, action_type, summary, payload_json, undone, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  ).run(
    id,
    params.actorId,
    params.actionType,
    params.summary,
    JSON.stringify(params.payload),
    createdAt
  );

  db.prepare(
    `DELETE FROM admin_undo_actions
     WHERE id NOT IN (
       SELECT id FROM admin_undo_actions ORDER BY created_at DESC LIMIT 40
     )`
  ).run();

  return id;
}

export function getLatestUndoState(): {
  latest: UndoStackItem | null;
  availableCount: number;
} {
  const db = getDb();
  const latestRow = db
    .prepare(
      `SELECT id, action_type, summary, created_at
       FROM admin_undo_actions
       WHERE undone = 0
       ORDER BY created_at DESC, rowid DESC
       LIMIT 1`
    )
    .get() as
    | { id: string; action_type: string; summary: string; created_at: string }
    | undefined;

  const countRow = db
    .prepare(`SELECT COUNT(*) AS cnt FROM admin_undo_actions WHERE undone = 0`)
    .get() as { cnt: number };

  return {
    latest: latestRow
      ? {
          id: latestRow.id,
          actionType: latestRow.action_type,
          summary: latestRow.summary,
          createdAt: latestRow.created_at,
        }
      : null,
    availableCount: Number(countRow?.cnt ?? 0),
  };
}

function restoreAttendanceRow(db: DatabaseSync, r: AttendanceRowSnapshot): void {
  const userExists = r.marked_by
    ? db.prepare(`SELECT id FROM users WHERE id = ?`).get(r.marked_by)
    : null;
  const safeMarkedBy = userExists ? r.marked_by : null;

  db.prepare(
    `INSERT INTO team_attendance (id, team_id, attendance_date, workers_present, full_day_count, half_day_count, absent_count, day_value, note, marked_by, marked_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(team_id, attendance_date) DO UPDATE SET
       workers_present = excluded.workers_present,
       full_day_count = excluded.full_day_count,
       half_day_count = excluded.half_day_count,
       absent_count = excluded.absent_count,
       day_value = excluded.day_value,
       note = excluded.note,
       marked_by = excluded.marked_by,
       updated_at = excluded.updated_at`
  ).run(
    r.id,
    r.team_id,
    r.attendance_date,
    r.workers_present,
    r.full_day_count ?? (r.day_value === 0.5 ? 0 : r.workers_present),
    r.half_day_count ?? (r.day_value === 0.5 ? r.workers_present : 0),
    r.absent_count ?? 0,
    r.day_value,
    r.note,
    safeMarkedBy,
    r.marked_at,
    r.updated_at
  );
}

function restoreHeadAssignments(db: DatabaseSync, assignments: HeadAssignmentSnapshot[]): void {
  const ins = db.prepare(
    `INSERT OR IGNORE INTO team_heads (id, user_id, team_id, assigned_at) VALUES (?, ?, ?, ?)`
  );
  for (const a of assignments) {
    const userExists = db.prepare(`SELECT id FROM users WHERE id = ?`).get(a.user_id);
    const teamExists = db.prepare(`SELECT id FROM teams WHERE id = ?`).get(a.team_id);
    if (userExists && teamExists) {
      ins.run(a.id, a.user_id, a.team_id, a.assigned_at);
    }
  }
}

/**
 * Reverts the requested (or latest) undoable Admin action inside a single transaction.
 */
export function executeUndoAction(actionId?: string): {
  undoneId: string;
  summary: string;
  actionType: string;
  eventType: 'attendance_updated' | 'team_changed';
  teamName?: string;
} {
  const db = getDb();

  return withTransaction(db, () => {
    const row = (
      actionId
        ? db
            .prepare(
              `SELECT id, action_type, summary, payload_json
               FROM admin_undo_actions
               WHERE id = ? AND undone = 0`
            )
            .get(actionId)
        : db
            .prepare(
              `SELECT id, action_type, summary, payload_json
               FROM admin_undo_actions
               WHERE undone = 0
               ORDER BY created_at DESC, rowid DESC
               LIMIT 1`
            )
            .get()
    ) as
      | { id: string; action_type: string; summary: string; payload_json: string }
      | undefined;

    if (!row) {
      throw new AppError(404, 'NOTHING_TO_UNDO', 'There is no recent Admin action left to undo.');
    }

    let payload: UndoPayload;
    try {
      payload = JSON.parse(row.payload_json) as UndoPayload;
    } catch {
      throw new AppError(500, 'INVALID_UNDO_PAYLOAD', 'Saved undo record could not be read.');
    }

    let eventType: 'attendance_updated' | 'team_changed' = 'attendance_updated';
    let teamName: string | undefined;

    switch (payload.kind) {
      case 'delete_attendance': {
        db.prepare(`DELETE FROM team_attendance WHERE id = ?`).run(payload.attendanceId);
        eventType = 'attendance_updated';
        teamName = payload.teamName;
        break;
      }

      case 'restore_attendance': {
        const teamExists = db.prepare(`SELECT id FROM teams WHERE id = ?`).get(payload.row.team_id);
        if (!teamExists) {
          throw new AppError(
            409,
            'UNDO_CONFLICT',
            'Cannot restore attendance because the team no longer exists.'
          );
        }
        restoreAttendanceRow(db, payload.row);
        eventType = 'attendance_updated';
        teamName = payload.teamName;
        break;
      }

      case 'delete_department': {
        const linked = db
          .prepare(`SELECT COUNT(*) AS cnt FROM teams WHERE department_id = ?`)
          .get(payload.id) as { cnt: number };
        if (Number(linked.cnt) > 0) {
          throw new AppError(
            409,
            'UNDO_CONFLICT',
            `Cannot undo creating "${payload.name}" because teams are already assigned to it.`
          );
        }
        db.prepare(`DELETE FROM departments WHERE id = ?`).run(payload.id);
        eventType = 'team_changed';
        break;
      }

      case 'restore_department': {
        const d = payload.row;
        db.prepare(
          `INSERT INTO departments (id, name, created_at)
           VALUES (?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET name = excluded.name`
        ).run(d.id, d.name, d.created_at);
        eventType = 'team_changed';
        break;
      }

      case 'restore_department_bundle': {
        const d = payload.department;
        db.prepare(
          `INSERT INTO departments (id, name, created_at)
           VALUES (?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET name = excluded.name`
        ).run(d.id, d.name, d.created_at);

        for (const t of payload.teams) {
          db.prepare(
            `INSERT INTO teams (id, department_id, name, total_strength, is_active, created_at)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
               department_id = excluded.department_id,
               name = excluded.name,
               total_strength = excluded.total_strength,
               is_active = excluded.is_active`
          ).run(t.id, t.department_id, t.name, t.total_strength, t.is_active, t.created_at);
        }

        for (const att of payload.attendance) {
          restoreAttendanceRow(db, att);
        }
        restoreHeadAssignments(db, payload.assignments);
        eventType = 'team_changed';
        break;
      }

      case 'delete_team': {
        const linked = db
          .prepare(`SELECT COUNT(*) AS cnt FROM team_attendance WHERE team_id = ?`)
          .get(payload.id) as { cnt: number };
        if (Number(linked.cnt) > 0) {
          throw new AppError(
            409,
            'UNDO_CONFLICT',
            `Cannot undo creating "${payload.name}" because it already has attendance records.`
          );
        }
        db.prepare(`DELETE FROM teams WHERE id = ?`).run(payload.id);
        eventType = 'team_changed';
        teamName = payload.name;
        break;
      }

      case 'restore_team': {
        const t = payload.row;
        const deptExists = db
          .prepare(`SELECT id FROM departments WHERE id = ?`)
          .get(t.department_id);
        if (!deptExists) {
          throw new AppError(
            409,
            'UNDO_CONFLICT',
            `Cannot restore team "${t.name}" because its group was deleted.`
          );
        }
        db.prepare(
          `INSERT INTO teams (id, department_id, name, total_strength, is_active, created_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             department_id = excluded.department_id,
             name = excluded.name,
             total_strength = excluded.total_strength,
             is_active = excluded.is_active`
        ).run(t.id, t.department_id, t.name, t.total_strength, t.is_active, t.created_at);
        eventType = 'team_changed';
        teamName = t.name;
        break;
      }

      case 'restore_team_bundle': {
        const t = payload.team;
        const deptExists = db
          .prepare(`SELECT id FROM departments WHERE id = ?`)
          .get(t.department_id);
        if (!deptExists) {
          throw new AppError(
            409,
            'UNDO_CONFLICT',
            `Cannot restore team "${t.name}" because its group was deleted.`
          );
        }
        db.prepare(
          `INSERT INTO teams (id, department_id, name, total_strength, is_active, created_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             department_id = excluded.department_id,
             name = excluded.name,
             total_strength = excluded.total_strength,
             is_active = excluded.is_active`
        ).run(t.id, t.department_id, t.name, t.total_strength, t.is_active, t.created_at);

        for (const att of payload.attendance) {
          restoreAttendanceRow(db, att);
        }
        restoreHeadAssignments(db, payload.assignments);
        eventType = 'team_changed';
        teamName = t.name;
        break;
      }

      case 'restore_head': {
        const headExists = db.prepare(`SELECT id FROM users WHERE id = ?`).get(payload.userId);
        if (!headExists) {
          throw new AppError(409, 'UNDO_CONFLICT', 'Team head account no longer exists.');
        }
        db.prepare(`UPDATE users SET full_name = ?, phone = ? WHERE id = ?`).run(
          payload.fullName,
          payload.phone,
          payload.userId
        );
        db.prepare(`DELETE FROM team_heads WHERE user_id = ?`).run(payload.userId);
        restoreHeadAssignments(db, payload.assignments);
        eventType = 'team_changed';
        break;
      }

      case 'restore_head_account': {
        const u = payload.user;
        db.prepare(
          `INSERT INTO users (id, email, password_hash, role, full_name, phone, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             full_name = excluded.full_name,
             phone = excluded.phone`
        ).run(u.id, u.email, u.password_hash, u.role, u.full_name, u.phone, u.created_at);
        restoreHeadAssignments(db, payload.assignments);
        eventType = 'team_changed';
        break;
      }
    }

    db.prepare(`UPDATE admin_undo_actions SET undone = 1 WHERE id = ?`).run(row.id);

    return {
      undoneId: row.id,
      summary: row.summary,
      actionType: row.action_type,
      eventType,
      teamName,
    };
  });
}
