import type { Response } from 'express';

export interface LiveAttendanceEvent {
  type: 'attendance_updated' | 'team_changed';
  teamId?: string;
  teamName?: string;
  workersPresent?: number;
  fullDayCount?: number;
  halfDayCount?: number;
  dayValue?: number;
  attendanceDate?: string;
  markedByName?: string;
  timestamp: string;
}

const clients = new Set<Response>();

/**
 * Registers an SSE client so Admin Portal screens update automatically in real time
 * the instant any Team Head submits or changes attendance.
 */
export function registerSseClient(res: Response): void {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  clients.add(res);
  res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`);

  const keepAlive = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(keepAlive);
      clients.delete(res);
    }
  }, 25_000);

  res.on('close', () => {
    clearInterval(keepAlive);
    clients.delete(res);
  });
}

export function broadcastLiveEvent(event: LiveAttendanceEvent): void {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch {
      clients.delete(res);
    }
  }
}

export function closeAllSseClients(): void {
  for (const res of clients) {
    try {
      res.end();
    } catch {
      // ignore already closed
    }
  }
  clients.clear();
}
