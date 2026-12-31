import { z } from 'zod';
import { isValidIsoDate } from './dates.js';

export const uuidSchema = z.string().uuid('Must be a valid UUID.');

export const isoDateSchema = z
  .string()
  .refine(isValidIsoDate, 'Date must be a valid YYYY-MM-DD value.');

export const departmentBodySchema = z.object({
  name: z.string().trim().min(2, 'Department name is required.').max(80),
});

export const createTeamSchema = z.object({
  departmentId: uuidSchema,
  name: z.string().trim().min(2, 'Team name is required.').max(100),
  totalStrength: z.coerce.number().int().min(1).max(1000),
  isActive: z.boolean().optional().default(true),
});

export const updateTeamSchema = z
  .object({
    departmentId: uuidSchema.optional(),
    name: z.string().trim().min(2).max(100).optional(),
    totalStrength: z.coerce.number().int().min(1).max(1000).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, 'At least one field is required.');

export const markAttendanceSchema = z
  .object({
    teamId: uuidSchema,
    attendanceDate: isoDateSchema.optional(),
    workersPresent: z.coerce.number().int().min(0).max(2000).optional(),
    fullDayCount: z.coerce.number().int().min(0).max(2000).optional(),
    halfDayCount: z.coerce.number().int().min(0).max(2000).optional(),
    absentCount: z.coerce.number().int().min(0).max(2000).optional(),
    dayValue: z
      .union([z.literal(0.5), z.literal(1), z.literal(1.0)])
      .optional()
      .transform((v) => (v === 0.5 ? 0.5 : v === undefined ? undefined : 1.0)),
    note: z.string().trim().max(240).optional().or(z.literal('')),
  })
  .refine(
    (v) =>
      v.workersPresent !== undefined ||
      v.fullDayCount !== undefined ||
      v.halfDayCount !== undefined,
    'Enter Full Day or Half Day member count.'
  );

export const updateSessionDurationSchema = z.object({
  teamId: uuidSchema,
  sessionDate: isoDateSchema,
  dayValue: z
    .union([z.literal(0.5), z.literal(1), z.literal(1.0)])
    .transform((v) => (v === 0.5 ? 0.5 : 1.0)),
});

export const createHeadSchema = z.object({
  fullName: z.string().trim().min(2, 'Team Head name is required.').max(100),
  teamIds: z.array(uuidSchema).min(1, 'Assign at least one team.'),
});

export const updateHeadSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  teamIds: z.array(uuidSchema).min(1, 'Assign at least one team.').optional(),
});

export const updateCredentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'Username must be at least 2 characters.')
    .max(40, 'Username is too long.'),
  newPassword: z
    .string()
    .trim()
    .min(4, 'Password must be at least 4 characters.')
    .max(64, 'Password is too long.')
    .optional()
    .or(z.literal('')),
});

export const updateSettingsSchema = z
  .object({
    site_name: z.string().trim().min(2).max(120).optional(),
    default_day_value: z.union([z.literal(0.5), z.literal(1), z.literal(1.0)]).optional(),
    timezone: z.string().trim().min(2).max(60).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, 'At least one setting value is required.');
