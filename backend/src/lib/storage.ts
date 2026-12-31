import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { env } from '../config/env.js';
import { checkpointDatabase, getDb, isPersistentDiskDb, withTransaction } from '../db/database.js';
import { hashPassword } from './authCrypto.js';
import { getServerToday } from './dates.js';
import { AppError } from './errors.js';
import { loadAppSettings, loadPortalCredentials } from './queries.js';

export interface DiskBackupFile {
  fileName: string;
  kind: 'daily' | 'manual' | 'pre-restore';
  createdAt: string;
  sizeBytes: number;
}

export interface StorageOverview {
  status: 'permanent';
  engine: string;
  databasePath: string;
  backupDirectory: string;
  databaseSizeBytes: number;
  counts: {
    daysRecorded: number;
    attendanceEntries: number;
    teams: number;
    departments: number;
    teamHeads: number;
  };
  dateRange: {
    firstDate: string | null;
    lastDate: string | null;
  };
  backups: DiskBackupFile[];
}

const backupPayloadSchema = z.object({
  app: z.literal('WorkTrack'),
  version: z.literal(1),
  exportedAt: z.string(),
  settings: z.object({
    site_name: z.string().min(1).max(120),
    default_day_value: z.union([z.literal(0.5), z.literal(1), z.literal(1.0)]),
    timezone: z.string().min(1).max(60),
    portal_username: z.string().min(1).max(60).optional(),
    portal_password_hash: z.string().min(1).optional(),
  }),
  departments: z.array(
    z.object({
      id: z.string().uuid(),
      name: z.string().min(1).max(100),
      created_at: z.string(),
    })
  ),
  teams: z.array(
    z.object({
      id: z.string().uuid(),
      department_id: z.string().uuid(),
      name: z.string().min(1).max(120),
      total_strength: z.coerce.number().int().min(1).max(1000),
      is_active: z.coerce.number().int().min(0).max(1),
      created_at: z.string(),
    })
  ),
  teamHeads: z.array(
    z.object({
      id: z.string().uuid(),
      full_name: z.string().min(1).max(120),
      phone: z.string().nullable().optional(),
      created_at: z.string(),
    })
  ),
  teamHeadAssignments: z.array(
    z.object({
      id: z.string().uuid(),
      user_id: z.string().uuid(),
      team_id: z.string().uuid(),
      assigned_at: z.string(),
    })
  ),
  attendance: z.array(
    z.object({
      id: z.string().uuid(),
      team_id: z.string().uuid(),
      attendance_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      workers_present: z.coerce.number().int().min(0).max(2000),
      full_day_count: z.coerce.number().int().min(0).max(2000).optional(),
      half_day_count: z.coerce.number().int().min(0).max(2000).optional(),
      absent_count: z.coerce.number().int().min(0).max(2000).optional(),
      day_value: z.coerce.number().transform((v) => (v === 0.5 ? 0.5 : 1.0)),
      note: z.string().nullable().optional(),
      marked_by: z.string().uuid().nullable().optional(),
      marked_at: z.string(),
      updated_at: z.string(),
    })
  ),
});

export type PermanentBackupPayload = z.infer<typeof backupPayloadSchema>;

export function getBackupDirectory(): string {
  if (!isPersistentDiskDb()) {
    return ':memory:';
  }
  return path.join(path.dirname(env.databasePath), 'backups');
}

export function buildPermanentBackupPayload(opts?: {
  includeCredentials?: boolean;
}): PermanentBackupPayload {
  const includeCredentials = opts?.includeCredentials ?? false;
  const db = getDb();
  const settings = loadAppSettings();
  const creds = includeCredentials ? loadPortalCredentials() : null;

  const departments = db
    .prepare(`SELECT id, name, created_at FROM departments ORDER BY name ASC`)
    .all() as PermanentBackupPayload['departments'];

  const teams = db
    .prepare(
      `SELECT id, department_id, name, total_strength, is_active, created_at FROM teams ORDER BY name ASC`
    )
    .all() as PermanentBackupPayload['teams'];

  const teamHeads = db
    .prepare(
      `SELECT id, full_name, phone, created_at FROM users WHERE role = 'team_head' ORDER BY full_name ASC`
    )
    .all() as PermanentBackupPayload['teamHeads'];

  const teamHeadAssignments = db
    .prepare(`SELECT id, user_id, team_id, assigned_at FROM team_heads`)
    .all() as PermanentBackupPayload['teamHeadAssignments'];

  const attendance = db
    .prepare(
      `SELECT id, team_id, attendance_date, workers_present, full_day_count, half_day_count, absent_count, day_value, note, marked_by, marked_at, updated_at
       FROM team_attendance
       ORDER BY attendance_date DESC, marked_at DESC`
    )
    .all() as PermanentBackupPayload['attendance'];

  return {
    app: 'WorkTrack',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: {
      ...settings,
      ...(creds
        ? {
            portal_username: creds.username,
            portal_password_hash: creds.passwordHash,
          }
        : {}),
    },
    departments,
    teams,
    teamHeads,
    teamHeadAssignments,
    attendance,
  };
}

function pruneOldBackups(dir: string, keepMax = 60): void {
  try {
    const entries = fs
      .readdirSync(dir)
      .filter((name) => /^worktrack-[a-z0-9_-]+\.json$/i.test(name))
      .map((name) => {
        const full = path.join(dir, name);
        const stat = fs.statSync(full);
        return { name, full, mtimeMs: stat.mtimeMs };
      })
      .sort((a, b) => b.mtimeMs - a.mtimeMs);

    for (const stale of entries.slice(keepMax)) {
      try {
        fs.unlinkSync(stale.full);
      } catch {
        // ignore
      }
    }
  } catch {
    // ignore
  }
}

export function writeDiskBackup(
  kind: 'daily' | 'manual' | 'pre-restore' = 'daily'
): DiskBackupFile | null {
  if (!isPersistentDiskDb()) return null;

  const dir = getBackupDirectory();
  fs.mkdirSync(dir, { recursive: true });

  checkpointDatabase(kind === 'manual' ? 'TRUNCATE' : 'PASSIVE');

  const settings = loadAppSettings();
  const todayIso = getServerToday(settings.timezone);
  const now = new Date();
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: settings.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const hh = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
  const mm = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const ss = timeParts.find((p) => p.type === 'second')?.value ?? '00';
  const timeStamp = `${hh}-${mm}-${ss}`;

  const fileName =
    kind === 'daily'
      ? `worktrack-daily-${todayIso}.json`
      : `worktrack-${kind}-${todayIso}_${timeStamp}.json`;

  const payload = buildPermanentBackupPayload({ includeCredentials: true });
  const serialized = JSON.stringify(payload, null, 2);
  const targetPath = path.join(dir, fileName);
  const tempPath = `${targetPath}.tmp`;

  // Atomic temp-file write + rename so backup files are never half-written
  fs.writeFileSync(tempPath, serialized, 'utf8');
  fs.renameSync(tempPath, targetPath);

  pruneOldBackups(dir, 60);

  const stat = fs.statSync(targetPath);
  return {
    fileName,
    kind,
    createdAt: stat.mtime.toISOString(),
    sizeBytes: stat.size,
  };
}

/** Non-throwing automatic daily snapshot called after attendance saves. */
export function syncDailyAutoBackup(): void {
  try {
    writeDiskBackup('daily');
  } catch {
    // Never interrupt an attendance write if backup folder is momentarily locked
  }
}

export function listDiskBackups(): DiskBackupFile[] {
  if (!isPersistentDiskDb()) return [];
  const dir = getBackupDirectory();
  if (!fs.existsSync(dir)) return [];

  try {
    return fs
      .readdirSync(dir)
      .filter((name) => /^worktrack-[a-z0-9_-]+\.json$/i.test(name))
      .map((fileName) => {
        const stat = fs.statSync(path.join(dir, fileName));
        const kind: DiskBackupFile['kind'] = fileName.startsWith('worktrack-daily-')
          ? 'daily'
          : fileName.startsWith('worktrack-pre-restore-')
            ? 'pre-restore'
            : 'manual';
        return {
          fileName,
          kind,
          createdAt: stat.mtime.toISOString(),
          sizeBytes: stat.size,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export function getStorageOverview(): StorageOverview {
  const db = getDb();

  const deptCount = (db.prepare(`SELECT COUNT(*) AS cnt FROM departments`).get() as { cnt: number })
    .cnt;
  const teamCount = (db.prepare(`SELECT COUNT(*) AS cnt FROM teams`).get() as { cnt: number }).cnt;
  const headCount = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'team_head'`).get() as {
      cnt: number;
    }
  ).cnt;
  const attStats = db
    .prepare(
      `SELECT
         COUNT(*) AS entries,
         COUNT(DISTINCT attendance_date) AS days,
         MIN(attendance_date) AS first_date,
         MAX(attendance_date) AS last_date
       FROM team_attendance`
    )
    .get() as {
    entries: number;
    days: number;
    first_date: string | null;
    last_date: string | null;
  };

  let databaseSizeBytes = 0;
  if (isPersistentDiskDb()) {
    for (const candidate of [env.databasePath, `${env.databasePath}-wal`]) {
      try {
        if (fs.existsSync(candidate)) {
          databaseSizeBytes += fs.statSync(candidate).size;
        }
      } catch {
        // ignore
      }
    }
  }

  return {
    status: 'permanent',
    engine: 'SQLite Permanent Storage (WAL + Auto Daily Backup)',
    databasePath: env.databasePath,
    backupDirectory: getBackupDirectory(),
    databaseSizeBytes,
    counts: {
      daysRecorded: Number(attStats.days ?? 0),
      attendanceEntries: Number(attStats.entries ?? 0),
      teams: Number(teamCount ?? 0),
      departments: Number(deptCount ?? 0),
      teamHeads: Number(headCount ?? 0),
    },
    dateRange: {
      firstDate: attStats.first_date ?? null,
      lastDate: attStats.last_date ?? null,
    },
    backups: listDiskBackups(),
  };
}

export function restorePermanentBackup(rawPayload: unknown): {
  restoredDepartments: number;
  restoredTeams: number;
  restoredHeads: number;
  restoredAttendance: number;
} {
  const parsed = backupPayloadSchema.safeParse(rawPayload);
  if (!parsed.success) {
    throw new AppError(400, 'INVALID_BACKUP_FILE', 'Selected file is not a valid WorkTrack backup.');
  }

  const data = parsed.data;
  const db = getDb();

  // Save a safety copy of current state before overwriting
  if (isPersistentDiskDb()) {
    try {
      writeDiskBackup('pre-restore');
    } catch {
      // continue even if pre-restore fails
    }
  }

  withTransaction(db, () => {
    // Clear operational data cleanly (preserving admin user account)
    db.prepare(`DELETE FROM team_attendance`).run();
    db.prepare(`DELETE FROM team_heads`).run();
    db.prepare(`DELETE FROM teams`).run();
    db.prepare(`DELETE FROM departments`).run();
    db.prepare(`DELETE FROM users WHERE role = 'team_head'`).run();
    db.prepare(`DELETE FROM admin_undo_actions`).run();

    // Restore settings
    const upsertSetting = db.prepare(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
    );
    upsertSetting.run('site_name', JSON.stringify(data.settings.site_name));
    upsertSetting.run('default_day_value', JSON.stringify(data.settings.default_day_value));
    upsertSetting.run('timezone', JSON.stringify(data.settings.timezone));
    if (data.settings.portal_username) {
      upsertSetting.run('portal_username', JSON.stringify(data.settings.portal_username));
    }
    if (data.settings.portal_password_hash) {
      upsertSetting.run('portal_password_hash', JSON.stringify(data.settings.portal_password_hash));
    }

    // Restore groups/departments
    const insDept = db.prepare(
      `INSERT INTO departments (id, name, created_at) VALUES (?, ?, ?)`
    );
    for (const d of data.departments) {
      insDept.run(d.id, d.name, d.created_at);
    }

    // Restore teams
    const insTeam = db.prepare(
      `INSERT INTO teams (id, department_id, name, total_strength, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const tm of data.teams) {
      insTeam.run(
        tm.id,
        tm.department_id,
        tm.name,
        tm.total_strength,
        tm.is_active,
        tm.created_at
      );
    }

    // Restore Team Heads
    const insHead = db.prepare(
      `INSERT INTO users (id, email, password_hash, role, full_name, phone, created_at)
       VALUES (?, ?, ?, 'team_head', ?, ?, ?)`
    );
    const validUserIds = new Set<string>(
      (db.prepare(`SELECT id FROM users`).all() as Array<{ id: string }>).map((r) => r.id)
    );
    for (const h of data.teamHeads) {
      const internalKey = `head.${crypto.randomBytes(8).toString('hex')}@internal.local`;
      const internalSecret = crypto.randomBytes(12).toString('hex');
      insHead.run(
        h.id,
        internalKey,
        hashPassword(internalSecret),
        h.full_name,
        h.phone ?? null,
        h.created_at
      );
      validUserIds.add(h.id);
    }

    // Restore Team Head assignments
    const insAssign = db.prepare(
      `INSERT OR IGNORE INTO team_heads (id, user_id, team_id, assigned_at) VALUES (?, ?, ?, ?)`
    );
    for (const a of data.teamHeadAssignments) {
      insAssign.run(a.id, a.user_id, a.team_id, a.assigned_at);
    }

    // Restore every single day's attendance records
    const teamStrengthById = new Map(data.teams.map((t) => [t.id, t.total_strength]));
    const insAtt = db.prepare(
      `INSERT INTO team_attendance
        (id, team_id, attendance_date, workers_present, full_day_count, half_day_count, absent_count, day_value, note, marked_by, marked_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const r of data.attendance) {
      const fullCount =
        r.full_day_count !== undefined
          ? r.full_day_count
          : r.day_value === 0.5
            ? 0
            : r.workers_present;
      const halfCount =
        r.half_day_count !== undefined
          ? r.half_day_count
          : r.day_value === 0.5
            ? r.workers_present
            : 0;
      const strength = teamStrengthById.get(r.team_id) ?? 0;
      const absentCount =
        r.absent_count !== undefined
          ? r.absent_count
          : Math.max(0, strength - r.workers_present);
      const safeMarkedBy = r.marked_by && validUserIds.has(r.marked_by) ? r.marked_by : null;
      insAtt.run(
        r.id,
        r.team_id,
        r.attendance_date,
        r.workers_present,
        fullCount,
        halfCount,
        absentCount,
        r.day_value,
        r.note ?? null,
        safeMarkedBy,
        r.marked_at,
        r.updated_at
      );
    }
  });

  checkpointDatabase('TRUNCATE');
  syncDailyAutoBackup();

  return {
    restoredDepartments: data.departments.length,
    restoredTeams: data.teams.length,
    restoredHeads: data.teamHeads.length,
    restoredAttendance: data.attendance.length,
  };
}

export function restoreFromDiskBackupFile(fileName: string): {
  restoredDepartments: number;
  restoredTeams: number;
  restoredHeads: number;
  restoredAttendance: number;
} {
  if (!isPersistentDiskDb()) {
    throw new AppError(400, 'NO_DISK_STORAGE', 'Disk backups are not available in memory mode.');
  }
  const safeName = path.basename(fileName);
  if (safeName !== fileName || !/^worktrack-[a-z0-9_-]+\.json$/i.test(safeName)) {
    throw new AppError(400, 'INVALID_BACKUP_NAME', 'Invalid backup file name.');
  }

  const fullPath = path.join(getBackupDirectory(), safeName);
  if (!fs.existsSync(fullPath)) {
    throw new AppError(404, 'BACKUP_NOT_FOUND', 'Backup file not found on disk.');
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch {
    throw new AppError(400, 'CORRUPT_BACKUP', 'Backup file could not be read.');
  }

  return restorePermanentBackup(parsedJson);
}

export type ResetWorkspaceMode = 'all' | 'heads_only' | 'keep_backup';

/**
 * Flexible workspace reset modes for client demos & real-world cleanup:
 * - 'heads_only': Clears ONLY Team Heads & assignments — keeps ALL Teams, Groups & Attendance 100% intact.
 * - 'keep_backup': Saves a permanent safety backup on disk FIRST, then clears Teams, Groups, Heads & Attendance so client can start fresh without losing old data.
 * - 'all': Full clean wipe (clears everything including old test backup files) for a 100% blank client handoff.
 */
export function resetWorkspaceData(mode: ResetWorkspaceMode = 'all'): void {
  const db = getDb();

  if (mode === 'heads_only') {
    withTransaction(db, () => {
      db.prepare(`DELETE FROM team_heads`).run();
      db.prepare(`DELETE FROM users WHERE role = 'team_head'`).run();
    });
    checkpointDatabase('TRUNCATE');
    syncDailyAutoBackup();
    return;
  }

  if (mode === 'keep_backup' && isPersistentDiskDb()) {
    try {
      writeDiskBackup('manual');
    } catch {
      // continue cleanly
    }
  }

  withTransaction(db, () => {
    db.prepare(`DELETE FROM team_attendance`).run();
    db.prepare(`DELETE FROM team_heads`).run();
    db.prepare(`DELETE FROM teams`).run();
    db.prepare(`DELETE FROM departments`).run();
    db.prepare(`DELETE FROM users WHERE role = 'team_head'`).run();
    db.prepare(`DELETE FROM admin_undo_actions`).run();
    db.prepare(`DELETE FROM audit_logs`).run();
  });

  if (mode === 'all' && isPersistentDiskDb()) {
    const dir = getBackupDirectory();
    if (fs.existsSync(dir)) {
      for (const name of fs.readdirSync(dir)) {
        if (/^worktrack-[a-z0-9_-]+\.json$/i.test(name)) {
          try {
            fs.unlinkSync(path.join(dir, name));
          } catch {
            // ignore
          }
        }
      }
    }
  }

  if (isPersistentDiskDb()) {
    checkpointDatabase('TRUNCATE');
  }
}
