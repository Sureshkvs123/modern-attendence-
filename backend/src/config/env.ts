import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const rawEnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  APP_TIMEZONE: z.string().min(1).default('Asia/Kolkata'),
  DATABASE_PATH: z.string().optional(),
  AUTH_REQUIRED: z.string().optional(),
  JWT_SECRET: z.string().optional().default(''),
  JWT_EXPIRES_HOURS: z.coerce.number().min(1).max(720).default(168),
  DEFAULT_PORTAL_USERNAME: z.string().trim().min(2).max(40).default('admin'),
  DEFAULT_PORTAL_PASSWORD: z.string().trim().min(4).max(64).default('work123'),
  BOOTSTRAP_ADMIN_NAME: z.string().min(2).default('Site Administrator'),
});

const parsed = rawEnvSchema.parse(process.env);
const isProduction = parsed.NODE_ENV === 'production';
const isVercel = Boolean(process.env.VERCEL);

// Opens automatically without password locally; enable AUTH_REQUIRED=true (or NODE_ENV=production) when deploying
const authRequired =
  parsed.AUTH_REQUIRED !== undefined
    ? parsed.AUTH_REQUIRED.trim().toLowerCase() === 'true'
    : isProduction;

function resolveConfiguredJwtSecret(): string | null {
  const raw = parsed.JWT_SECRET.trim();
  const isPlaceholder = raw.includes('replace-with-');
  if (raw.length >= 24 && !isPlaceholder) {
    return raw;
  }
  return null;
}

const rawDbPath =
  parsed.DATABASE_PATH?.trim() ||
  (isVercel ? path.join(os.tmpdir(), 'worktrack.db') : './data/worktrack.db');

const resolvedDbPath =
  rawDbPath === ':memory:'
    ? ':memory:'
    : path.isAbsolute(rawDbPath)
      ? rawDbPath
      : path.resolve(process.cwd(), rawDbPath);

const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter((u): u is string => Boolean(u && u.trim()))
  .map((u) => (u.startsWith('http') ? u.trim() : `https://${u.trim()}`));

export const env = {
  port: parsed.PORT,
  nodeEnv: parsed.NODE_ENV,
  isProduction,
  isVercel,
  authRequired,
  corsOrigins: Array.from(
    new Set([
      ...parsed.CORS_ORIGIN.split(',')
        .map((o) => o.trim())
        .filter(Boolean),
      ...vercelOrigins,
    ])
  ),
  appTimezone: parsed.APP_TIMEZONE,
  databasePath: resolvedDbPath,
  jwtSecret: resolveConfiguredJwtSecret(),
  jwtExpiresSeconds: Math.round(parsed.JWT_EXPIRES_HOURS * 3600),
  defaultPortalUsername: parsed.DEFAULT_PORTAL_USERNAME,
  defaultPortalPassword: parsed.DEFAULT_PORTAL_PASSWORD,
  // Internal DB column placeholders only — never prompted or displayed anywhere
  bootstrapAdminEmail: 'admin.internal@worktrack.local',
  bootstrapAdminPassword: 'passwordless-internal-token',
  bootstrapAdminName: parsed.BOOTSTRAP_ADMIN_NAME,
};
