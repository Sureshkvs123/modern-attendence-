import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { hashPassword } from './authCrypto.js';
import { normalizeTimezone } from './dates.js';
import type { TeamAttendanceEntry, TeamMeta } from './metrics.js';

/**
 * Resolves the active JWT signing secret safely:
 * - Uses JWT_SECRET from backend/.env when configured (>= 24 chars, non-placeholder).
 * - Otherwise auto-generates and persists a unique 64-char random hex secret inside SQLite
 *   app_settings so production deployments never fall back to a public hardcoded secret.
 */
export function getRuntimeJwtSecret(): string {
  if (env.jwtSecret) {
    return env.jwtSecret;
  }
  const db = getDb();
  const row = db
    .prepare(`SELECT value_json FROM app_settings WHERE key = 'server_jwt_secret'`)
    .get() as { value_json: string } | undefined;

  if (row?.value_json) {
    try {
      const parsed = JSON.parse(row.value_json);
      if (typeof parsed === 'string' && parsed.length >= 32) {
        return parsed;
      }
    } catch {
      // regenerate cleanly below
    }
  }

  const generated = crypto.randomBytes(32).toString('hex');
  db.prepare(
    `INSERT INTO app_settings (key, value_json, updated_at)
     VALUES ('server_jwt_secret', ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(JSON.stringify(generated));
  return generated;
}

export interface PortalCredentials {
  username: string;
  passwordHash: string;
}

export function loadPortalCredentials(): PortalCredentials {
  const db = getDb();
  const rows = db
    .prepare(`SELECT key, value_json FROM app_settings WHERE key IN ('portal_username', 'portal_password_hash')`)
    .all() as Array<{ key: string; value_json: string }>;

  let username = env.defaultPortalUsername;
  let passwordHash = '';

  for (const row of rows) {
    let val: unknown;
    try {
      val = JSON.parse(row.value_json);
    } catch {
      val = row.value_json;
    }
    if (row.key === 'portal_username' && typeof val === 'string' && val.trim()) {
      username = val.trim();
    } else if (row.key === 'portal_password_hash' && typeof val === 'string' && val.trim()) {
      passwordHash = val.trim();
    }
  }

  if (!passwordHash) {
    passwordHash = hashPassword(env.defaultPortalPassword);
    db.prepare(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES ('portal_password_hash', ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
    ).run(JSON.stringify(passwordHash));
  }

  return { username, passwordHash };
}

export function savePortalCredentials(params: { username: string; newPassword?: string }): {
  username: string;
  passwordChanged: boolean;
} {
  const db = getDb();
  const cleanUsername = params.username.trim();
  const upsert = db.prepare(
    `INSERT INTO app_settings (key, value_json, updated_at)
     VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  );
  upsert.run('portal_username', JSON.stringify(cleanUsername));

  let passwordChanged = false;
  if (params.newPassword && params.newPassword.trim()) {
    upsert.run('portal_password_hash', JSON.stringify(hashPassword(params.newPassword.trim())));
    passwordChanged = true;
  }

  return { username: cleanUsername, passwordChanged };
}

export interface AppSettingsMap {
  site_name: string;
  default_day_value: 0.5 | 1.0;
  timezone: string;
}

const DEFAULT_SETTINGS: AppSettingsMap = {
  site_name: 'WorkTrack',
  default_day_value: 1.0,
  timezone: env.appTimezone,
};

export function loadAppSettings(): AppSettingsMap {
  const db = getDb();
  const rows = db.prepare(`SELECT key, value_json FROM app_settings`).all() as Array<{
    key: string;
    value_json: string;
  }>;

  const result: AppSettingsMap = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    let val: unknown;
    try {
      val = JSON.parse(row.value_json);
    } catch {
      val = row.value_json;
    }

    switch (row.key) {
      case 'site_name':
        if (typeof val === 'string' && val.trim()) result.site_name = val.trim();
        break;
      case 'default_day_value':
        result.default_day_value = Number(val) === 0.5 ? 0.5 : 1.0;
        break;
      case 'timezone':
        if (typeof val === 'string' && val.trim()) result.timezone = normalizeTimezone(val.trim());
        break;
      default:
        break;
    }
  }
  return result;
}

export function fetchTeamsWithDepartments(opts?: {
  teamIds?: string[];
  departmentId?: string;
  onlyActive?: boolean;
}): TeamMeta[] {
  if (opts?.teamIds && opts.teamIds.length === 0) return [];

  const db = getDb();
  const where: string[] = [];
  const params: Array<string | number> = [];

  if (opts?.teamIds && opts.teamIds.length > 0) {
    where.push(`t.id IN (${opts.teamIds.map(() => '?').join(', ')})`);
    params.push(...opts.teamIds);
  }
  if (opts?.departmentId) {
    where.push(`t.department_id = ?`);
    params.push(opts.departmentId);
  }
  if (opts?.onlyActive) {
    where.push(`t.is_active = 1`);
  }

  const sql = `
    SELECT t.id, t.name, t.department_id, d.name AS department_name, t.total_strength, t.is_active
    FROM teams t
    JOIN departments d ON d.id = t.department_id
    ${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY t.name ASC
  `;

  const rows = db.prepare(sql).all(...params) as Array<{
    id: string;
    name: string;
    department_id: string;
    department_name: string;
    total_strength: number;
    is_active: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    departmentId: r.department_id,
    departmentName: r.department_name,
    totalStrength: r.total_strength,
    isActive: r.is_active === 1,
  }));
}

export function fetchTeamAttendanceEntries(opts?: {
  teamIds?: string[];
  fromDate?: string;
  toDate?: string;
}): TeamAttendanceEntry[] {
  if (opts?.teamIds && opts.teamIds.length === 0) return [];

  const db = getDb();
  const where: string[] = [];
  const params: Array<string | number> = [];

  if (opts?.teamIds && opts.teamIds.length > 0) {
    where.push(`ta.team_id IN (${opts.teamIds.map(() => '?').join(', ')})`);
    params.push(...opts.teamIds);
  }
  if (opts?.fromDate) {
    where.push(`ta.attendance_date >= ?`);
    params.push(opts.fromDate);
  }
  if (opts?.toDate) {
    where.push(`ta.attendance_date <= ?`);
    params.push(opts.toDate);
  }

  const sql = `
    SELECT
      ta.id, ta.team_id, ta.attendance_date, ta.workers_present,
      ta.full_day_count, ta.half_day_count, ta.absent_count, ta.day_value,
      ta.note, ta.marked_by, ta.marked_at, ta.updated_at,
      COALESCE(u.full_name, 'Admin') AS marked_by_name,
      COALESCE(u.role, 'admin') AS marked_by_role
    FROM team_attendance ta
    LEFT JOIN users u ON u.id = ta.marked_by
    ${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ta.attendance_date DESC, ta.marked_at DESC
  `;

  const rows = db.prepare(sql).all(...params) as Array<{
    id: string;
    team_id: string;
    attendance_date: string;
    workers_present: number;
    full_day_count: number;
    half_day_count: number;
    absent_count: number;
    day_value: number;
    note: string | null;
    marked_by: string | null;
    marked_at: string;
    updated_at: string;
    marked_by_name: string;
    marked_by_role: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    teamId: r.team_id,
    attendanceDate: r.attendance_date,
    workersPresent: Number(r.workers_present),
    fullDayCount: Number(r.full_day_count),
    halfDayCount: Number(r.half_day_count),
    absentCount: Number(r.absent_count ?? 0),
    dayValue: Number(r.day_value),
    note: r.note,
    markedBy: r.marked_by,
    markedByName: r.marked_by_name,
    markedByRole: r.marked_by_role,
    markedAt: r.marked_at,
    updatedAt: r.updated_at,
  }));
}
