export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function mapDatabaseError(err: unknown, fallbackMessage = 'Database operation failed.'): AppError {
  if (err instanceof AppError) return err;
  const msg = err instanceof Error ? err.message : String(err);

  if (msg.includes('UNIQUE constraint failed')) {
    return new AppError(409, 'DUPLICATE_ENTRY', 'A record with this unique value already exists.');
  }
  if (msg.includes('FOREIGN KEY constraint failed')) {
    return new AppError(
      409,
      'REFERENCED_RECORD',
      'Cannot complete this action because related attendance records exist. Deactivate instead of deleting.'
    );
  }
  if (msg.includes('CHECK constraint failed')) {
    return new AppError(400, 'CHECK_VIOLATION', 'One or more field values failed validation constraints.');
  }
  return new AppError(500, 'DATABASE_ERROR', fallbackMessage);
}
