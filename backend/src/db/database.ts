import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';
import { hashPassword } from '../lib/authCrypto.js';

let singletonDb: DatabaseSync | null = null;
let usingTestMemoryDb = false;

const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'team_head' CHECK (role IN ('admin', 'team_head')),
  full_name     TEXT NOT NULL,
  phone         TEXT,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS departments (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS teams (
  id             TEXT PRIMARY KEY,
  department_id  TEXT NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  name           TEXT NOT NULL,
  total_strength INTEGER NOT NULL CHECK (total_strength >= 1),
  is_active      INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (department_id, name)
);

CREATE TABLE IF NOT EXISTS team_heads (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_id     TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  assigned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (user_id, team_id)
);

-- Privacy-first, check-in/marking only: team-wise daily attendance marked ONLY by Admin or Team Head.
-- Work Duration (day_value IN (0.5, 1.0)) is stored independently from Person-Days (workers_present).
CREATE TABLE IF NOT EXISTS team_attendance (
  id              TEXT PRIMARY KEY,
  team_id         TEXT NOT NULL REFERENCES teams(id) ON DELETE RESTRICT,
  attendance_date TEXT NOT NULL,
  workers_present INTEGER NOT NULL CHECK (workers_present >= 0),
  full_day_count  INTEGER NOT NULL DEFAULT 0 CHECK (full_day_count >= 0),
  half_day_count  INTEGER NOT NULL DEFAULT 0 CHECK (half_day_count >= 0),
  absent_count    INTEGER NOT NULL DEFAULT 0 CHECK (absent_count >= 0),
  day_value       REAL NOT NULL DEFAULT 1.0 CHECK (day_value IN (0.5, 1.0)),
  note            TEXT,
  marked_by       TEXT REFERENCES users(id) ON DELETE SET NULL,
  marked_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (team_id, attendance_date)
);

CREATE TABLE IF NOT EXISTS app_settings (
  key        TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id            TEXT PRIMARY KEY,
  actor_id      TEXT REFERENCES users(id) ON DELETE SET NULL,
  action        TEXT NOT NULL,
  entity_type   TEXT NOT NULL,
  entity_id     TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Persistent LIFO Undo stack so Admins can reverse mistakes with 1 click
CREATE TABLE IF NOT EXISTS admin_undo_actions (
  id           TEXT PRIMARY KEY,
  actor_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
  action_type  TEXT NOT NULL,
  summary      TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  undone       INTEGER NOT NULL DEFAULT 0 CHECK (undone IN (0, 1)),
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_teams_department_id ON teams(department_id);
CREATE INDEX IF NOT EXISTS idx_teams_is_active ON teams(is_active);
CREATE INDEX IF NOT EXISTS idx_team_heads_user_id ON team_heads(user_id);
CREATE INDEX IF NOT EXISTS idx_team_heads_team_id ON team_heads(team_id);
CREATE INDEX IF NOT EXISTS idx_team_attendance_team_date ON team_attendance(team_id, attendance_date);
CREATE INDEX IF NOT EXISTS idx_team_attendance_date ON team_attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_team_attendance_marked_at ON team_attendance(marked_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_undo_active ON admin_undo_actions(undone, created_at DESC);
`;

function initSchemaAndDefaults(db: DatabaseSync): void {
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA synchronous = FULL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec(SCHEMA_SQL);

  // Safely migrate existing SQLite databases to include full_day_count & half_day_count
  const cols = db.prepare(`PRAGMA table_info(team_attendance)`).all() as Array<{ name: string }>;
  const colNames = new Set(cols.map((c) => c.name));
  if (!colNames.has('full_day_count')) {
    db.exec(
      `ALTER TABLE team_attendance ADD COLUMN full_day_count INTEGER NOT NULL DEFAULT 0 CHECK (full_day_count >= 0);`
    );
  }
  if (!colNames.has('half_day_count')) {
    db.exec(
      `ALTER TABLE team_attendance ADD COLUMN half_day_count INTEGER NOT NULL DEFAULT 0 CHECK (half_day_count >= 0);`
    );
  }
  if (!colNames.has('absent_count')) {
    db.exec(
      `ALTER TABLE team_attendance ADD COLUMN absent_count INTEGER NOT NULL DEFAULT 0 CHECK (absent_count >= 0);`
    );
    db.exec(`
      UPDATE team_attendance
      SET absent_count = MAX(
        0,
        COALESCE((SELECT total_strength FROM teams WHERE teams.id = team_attendance.team_id), 0) - workers_present
      );
    `);
  }
  // Backfill older rows so existing attendance records immediately carry full/half breakdown
  db.exec(`
    UPDATE team_attendance
    SET
      full_day_count = CASE WHEN day_value = 0.5 THEN 0 ELSE workers_present END,
      half_day_count = CASE WHEN day_value = 0.5 THEN workers_present ELSE 0 END
    WHERE full_day_count = 0 AND half_day_count = 0 AND workers_present > 0;
  `);

  const insertSetting = db.prepare(
    `INSERT OR IGNORE INTO app_settings (key, value_json) VALUES (?, ?)`
  );
  insertSetting.run('site_name', JSON.stringify('WorkTrack'));
  insertSetting.run('default_day_value', JSON.stringify(1.0));
  insertSetting.run('timezone', JSON.stringify(env.appTimezone));
  // Common simple portal credentials (both username & password can be changed in Settings)
  insertSetting.run('portal_username', JSON.stringify(env.defaultPortalUsername));
  insertSetting.run('portal_password_hash', JSON.stringify(hashPassword(env.defaultPortalPassword)));

  // Migrate legacy default site name cleanly to "WorkTrack" without touching custom names
  db.prepare(
    `UPDATE app_settings SET value_json = ? WHERE key = 'site_name' AND value_json = ?`
  ).run(JSON.stringify('WorkTrack'), JSON.stringify('WorkTrack Construction Site'));

  // Bootstrap initial Admin account ONLY if no admin exists (no fake teams/departments created)
  const adminCountRow = db
    .prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'`)
    .get() as { cnt: number };

  if ((adminCountRow?.cnt ?? 0) === 0) {
    db.prepare(
      `INSERT OR IGNORE INTO users (id, email, password_hash, role, full_name, phone)
       VALUES (?, ?, ?, 'admin', ?, NULL)`
    ).run(
      crypto.randomUUID(),
      env.bootstrapAdminEmail,
      hashPassword(env.bootstrapAdminPassword),
      env.bootstrapAdminName
    );
  }
}

export function createDatabase(dbPath: string): DatabaseSync {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  initSchemaAndDefaults(db);
  return db;
}

export function getDb(): DatabaseSync {
  if (!singletonDb) {
    singletonDb = createDatabase(env.databasePath);
  }
  return singletonDb;
}

export function setDbForTesting(db: DatabaseSync | null): void {
  if (singletonDb && singletonDb !== db) {
    try {
      singletonDb.close();
    } catch {
      // ignore already closed
    }
  }
  singletonDb = db;
  usingTestMemoryDb = db !== null;
}

export function isPersistentDiskDb(): boolean {
  return !usingTestMemoryDb && env.databasePath !== ':memory:';
}

export function checkpointDatabase(mode: 'PASSIVE' | 'TRUNCATE' = 'PASSIVE'): void {
  if (!isPersistentDiskDb() || !singletonDb) return;
  try {
    singletonDb.exec(`PRAGMA wal_checkpoint(${mode});`);
  } catch {
    // Non-fatal if another reader is momentarily active
  }
}

export function closeDb(): void {
  if (singletonDb) {
    checkpointDatabase('TRUNCATE');
    singletonDb.close();
    singletonDb = null;
  }
}

export function withTransaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback failure
    }
    throw err;
  }
}
