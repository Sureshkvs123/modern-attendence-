import { useEffect, useRef } from 'react';
import { getLocalTodayIso } from '../lib/format';

/**
 * Automatically detects when midnight passes / a new calendar day starts
 * (including when a phone or office PC wakes up the next morning with the tab left open)
 * and invokes `onNewDay(newTodayIso, previousTodayIso)` so attendance resets cleanly for the new day.
 */
export function useAutoDailyRollover(
  onNewDay: (newTodayIso: string, previousTodayIso: string) => void
): void {
  const todayRef = useRef(getLocalTodayIso());
  const cbRef = useRef(onNewDay);
  cbRef.current = onNewDay;

  useEffect(() => {
    const checkDate = () => {
      const current = getLocalTodayIso();
      if (current !== todayRef.current) {
        const previous = todayRef.current;
        todayRef.current = current;
        cbRef.current(current, previous);
      }
    };

    const interval = window.setInterval(checkDate, 30_000);
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        checkDate();
      }
    };

    window.addEventListener('focus', checkDate);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', checkDate);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, []);
}
