import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
import { signJwt, verifyPassword } from '../lib/authCrypto.js';
import { getServerToday } from '../lib/dates.js';
import { AppError } from '../lib/errors.js';
import {
  fetchTeamsWithDepartments,
  getRuntimeJwtSecret,
  loadAppSettings,
  loadPortalCredentials,
} from '../lib/queries.js';
import { requireAuth, type UserRole } from '../middleware/auth.js';
import { authLoginLimiter } from '../middleware/rateLimit.js';

export const authRouter = Router();

const enterSchema = z.object({
  role: z.enum(['admin', 'team_head']).default('admin'),
  userId: z.string().uuid().optional(),
});

const portalLoginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.').max(60),
  password: z.string().min(1, 'Password is required.').max(100),
  role: z.enum(['admin', 'team_head']).default('admin'),
  userId: z.string().uuid().optional(),
});

type UserSessionRow = {
  id: string;
  role: UserRole;
  full_name: string;
};

function buildUserSessionResponse(userRow: UserSessionRow) {
  const db = getDb();
  const assignedTeamIds =
    userRow.role === 'team_head'
      ? (
          db
            .prepare(`SELECT team_id FROM team_heads WHERE user_id = ?`)
            .all(userRow.id) as Array<{ team_id: string }>
        ).map((r) => r.team_id)
      : [];

  const assignedTeams =
    userRow.role === 'team_head' && assignedTeamIds.length > 0
      ? fetchTeamsWithDepartments({ teamIds: assignedTeamIds })
      : [];

  const accessToken = signJwt(
    { sub: userRow.id, role: userRow.role },
    getRuntimeJwtSecret(),
    env.jwtExpiresSeconds
  );

  return {
    accessToken,
    expiresIn: env.jwtExpiresSeconds,
    user: {
      id: userRow.id,
      role: userRow.role,
      fullName: userRow.full_name,
      assignedTeams,
    },
  };
}

function findPortalUser(role: UserRole, userId?: string): UserSessionRow {
  const db = getDb();
  if (role === 'team_head') {
    const row = userId
      ? (db
          .prepare(`SELECT id, role, full_name FROM users WHERE id = ? AND role = 'team_head'`)
          .get(userId) as UserSessionRow | undefined)
      : (db
          .prepare(
            `SELECT id, role, full_name FROM users WHERE role = 'team_head' ORDER BY created_at ASC LIMIT 1`
          )
          .get() as UserSessionRow | undefined);

    if (!row) {
      throw new AppError(
        404,
        'NO_TEAM_HEAD',
        'No Team Head has been added yet. Add Team Heads under Admin → Team Heads first.'
      );
    }
    return row;
  }

  const adminRow = db
    .prepare(
      `SELECT id, role, full_name FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1`
    )
    .get() as UserSessionRow | undefined;

  if (!adminRow) {
    throw new AppError(404, 'NO_ADMIN', 'Admin account not found.');
  }
  return adminRow;
}

/**
 * GET /api/auth/config
 * Lists registered Team Heads (name & assigned team names only — NO email/phone)
 * and whether password login is currently enforced.
 */
authRouter.get('/config', (_req, res) => {
  const db = getDb();
  const headRows = db
    .prepare(`SELECT id, full_name FROM users WHERE role = 'team_head' ORDER BY full_name ASC`)
    .all() as Array<{ id: string; full_name: string }>;

  const assignRows = db
    .prepare(
      `SELECT th.user_id, t.name AS team_name
       FROM team_heads th
       JOIN teams t ON t.id = th.team_id`
    )
    .all() as Array<{ user_id: string; team_name: string }>;

  const teamsByHead = new Map<string, string[]>();
  for (const r of assignRows) {
    const list = teamsByHead.get(r.user_id) ?? [];
    list.push(r.team_name);
    teamsByHead.set(r.user_id, list);
  }

  res.json({
    authRequired: env.authRequired,
    heads: headRows.map((h) => ({
      id: h.id,
      fullName: h.full_name,
      teamNames: teamsByHead.get(h.id) ?? [],
    })),
  });
});

/**
 * POST /api/auth/enter
 * Direct passwordless auto-open — active ONLY when AUTH_REQUIRED=false (local development).
 */
authRouter.post('/enter', (req, res, next) => {
  try {
    if (env.authRequired) {
      throw new AppError(403, 'AUTH_REQUIRED', 'Username and password login is required on this server.');
    }

    const body = enterSchema.parse(req.body ?? {});
    const userRow = findPortalUser(body.role, body.userId);
    res.json(buildUserSessionResponse(userRow));
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Common Username + Password login for Admin & Team Heads (used when AUTH_REQUIRED=true on deployment).
 */
authRouter.post('/login', authLoginLimiter, (req, res, next) => {
  try {
    const body = portalLoginSchema.parse(req.body ?? {});
    const creds = loadPortalCredentials();

    const usernameMatches =
      body.username.trim().toLowerCase() === creds.username.trim().toLowerCase();
    const passwordMatches = verifyPassword(body.password.trim(), creds.passwordHash);

    if (!usernameMatches || !passwordMatches) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid username or password.');
    }

    const userRow = findPortalUser(body.role, body.userId);
    res.json(buildUserSessionResponse(userRow));
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 */
authRouter.get('/me', requireAuth, (req, res) => {
  const user = req.user!;
  const assignedTeams =
    user.role === 'team_head' && user.assignedTeamIds.length > 0
      ? fetchTeamsWithDepartments({ teamIds: user.assignedTeamIds })
      : [];

  res.json({
    id: user.id,
    role: user.role,
    fullName: user.fullName,
    assignedTeams,
  });
});

/**
 * GET /api/auth/server-time
 */
authRouter.get('/server-time', requireAuth, (_req, res) => {
  const settings = loadAppSettings();
  res.json({
    serverDate: getServerToday(settings.timezone),
    serverIso: new Date().toISOString(),
    timezone: settings.timezone,
    siteName: settings.site_name,
  });
});

authRouter.post('/logout', (_req, res) => {
  res.json({ ok: true });
});
