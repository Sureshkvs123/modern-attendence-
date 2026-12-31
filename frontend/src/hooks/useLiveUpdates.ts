import { useEffect, useRef } from 'react';
import { getAccessToken, getApiBaseUrl } from '../lib/api';

export interface LiveEventPayload {
  type: 'connected' | 'attendance_updated' | 'team_changed';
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

/**
 * Subscribes to WorkTrack's authenticated live Server-Sent Events stream (/api/events).
 * Debounces bursts cleanly so rapid updates never trigger redundant fetches.
 */
export function useLiveUpdates(onEvent: (evt: LiveEventPayload) => void): void {
  const handlerRef = useRef(onEvent);
  handlerRef.current = onEvent;

  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    const url = `${getApiBaseUrl()}/events?token=${encodeURIComponent(token)}`;
    let es: EventSource | null = null;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    try {
      es = new EventSource(url);
      es.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(msg.data) as LiveEventPayload;
          if (parsed.type === 'attendance_updated' || parsed.type === 'team_changed') {
            if (debounceTimer) clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
              handlerRef.current(parsed);
            }, 140);
          }
        } catch {
          // ignore malformed messages
        }
      };
    } catch {
      // ignore if EventSource unavailable
    }

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      es?.close();
    };
  }, []);
}
