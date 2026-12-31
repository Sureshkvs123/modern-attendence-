import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly rolls integers to their latest value with a crisp ease-out curve.
 * Automatically respects prefers-reduced-motion.
 */
export function AnimatedCounter({ value, durationMs = 340 }: { value: number; durationMs?: number }) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const startVal = fromRef.current;
    if (startVal === value) {
      setDisplay(value);
      return;
    }

    const reducedMotion =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('wt-reduce-motion');
    if (reducedMotion) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (value - startVal) * eased);
      setDisplay(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        fromRef.current = value;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      fromRef.current = value;
    };
  }, [value, durationMs]);

  return <>{display}</>;
}
