import crypto from 'node:crypto';
import { getDb } from '../db/database.js';

export interface AuditLogInput {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}

/**
 * Appends an administrative event into audit_logs.
 */
export function writeAuditLog(entry: AuditLogInput): void {
  try {
    const db = getDb();
    db.prepare(
      `INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, metadata_json)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      entry.actorId,
      entry.action,
      entry.entityType,
      entry.entityId ?? null,
      JSON.stringify(entry.metadata ?? {})
    );
  } catch (err) {
    console.error('[audit_logs] failed to insert audit entry:', err);
  }
}
