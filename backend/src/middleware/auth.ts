import type { NextFunction, Request, Response } from 'express';
import { getDb } from '../db/database.js';
import { verifyJwt } from '../lib/authCrypto.js';
import { AppError } from '../lib/errors.js';
import { getRuntimeJwtSecret } from '../lib/queries.js';

export type UserRole = 'admin' | 'team_head';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone: string | null;
  assignedTeamIds: string[];
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication token is required.');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const claims = verifyJwt(token, getRuntimeJwtSecret());
    if (!claims) {
      throw new AppError(401, 'INVALID_TOKEN', 'Your session is invalid or expired. Please sign in again.');
    }

    const db = getDb();
    const userRow = db
      .prepare(`SELECT id, email, role, full_name, phone FROM users WHERE id = ?`)
      .get(claims.sub) as
      | { id: string; email: string; role: UserRole; full_name: string; phone: string | null }
      | undefined;

    if (!userRow) {
      throw new AppError(401, 'INVALID_TOKEN', 'User account no longer exists.');
    }

    let assignedTeamIds: string[] = [];
    if (userRow.role === 'team_head') {
      const assignments = db
        .prepare(`SELECT team_id FROM team_heads WHERE user_id = ?`)
        .all(userRow.id) as Array<{ team_id: string }>;
      assignedTeamIds = assignments.map((a) => a.team_id);
    }

    req.user = {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role,
      fullName: userRow.full_name,
      phone: userRow.phone,
      assignedTeamIds,
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(new AppError(403, 'FORBIDDEN', 'Administrator privileges are required for this action.'));
    return;
  }
  next();
}

export function requireHead(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'));
    return;
  }
  if (req.user.role !== 'team_head') {
    next(new AppError(403, 'FORBIDDEN', 'This endpoint is reserved for team head accounts.'));
    return;
  }
  next();
}
