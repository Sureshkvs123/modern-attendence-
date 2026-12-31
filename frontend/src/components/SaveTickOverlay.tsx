import { useEffect, type CSSProperties } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface SaveTickOverlayProps {
  open: boolean;
  title?: string;
  subtitle: string;
  onClose: () => void;
  autoCloseMs?: number;
}

const BURST_DOTS: Array<{ x: string; y: string; color: string; size: number; delay: string }> = [
  { x: '-56px', y: '-42px', color: '#34D399', size: 9, delay: '120ms' },
  { x: '0px', y: '-64px', color: '#38BDF8', size: 8, delay: '140ms' },
  { x: '56px', y: '-42px', color: '#34D399', size: 9, delay: '160ms' },
  { x: '68px', y: '4px', color: '#FB923C', size: 8, delay: '180ms' },
  { x: '48px', y: '50px', color: '#0273A8', size: 9, delay: '200ms' },
  { x: '0px', y: '62px', color: '#34D399', size: 7, delay: '170ms' },
  { x: '-48px', y: '50px', color: '#38BDF8', size: 9, delay: '150ms' },
  { x: '-68px', y: '4px', color: '#FB923C', size: 8, delay: '130ms' },
];

/**
 * Center-screen animated SVG Tick Mark (✓) confirmation popup shown every time
 * Admin or Team Head saves/updates attendance — impossible to miss even when scrolled down.
 */
export function SaveTickOverlay({
  open,
  title,
  subtitle,
  onClose,
  autoCloseMs = 2400,
}: SaveTickOverlayProps) {
  const { t } = useLanguage();
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onClose, autoCloseMs);
    return () => clearTimeout(timer);
  }, [open, autoCloseMs, onClose]);

  if (!open) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/40 p-4 backdrop-blur-[3px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="wt-overlay-card-in flex w-full max-w-sm flex-col items-center rounded-[30px] border-2 border-emerald-200 bg-white px-7 py-8 text-center shadow-float"
      >
        {/* Animated Drawing Tick Mark + Sparkle Burst */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-emerald-400/20 blur-md"
          />

          <svg viewBox="0 0 80 80" className="relative z-10 h-24 w-24" aria-hidden="true">
            <circle cx="40" cy="40" r="35" fill="#ECFDF5" />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke="#10B981"
              strokeWidth="4.5"
              strokeLinecap="round"
              transform="rotate(-90 40 40)"
              className="wt-tick-circle-draw"
            />
            <path
              d="M24 41.5L35 52.5L56.5 29.5"
              fill="none"
              stroke="#059669"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="wt-tick-mark-draw"
            />
          </svg>

          {BURST_DOTS.map((dot, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="wt-sparkle-dot pointer-events-none absolute rounded-full"
              style={
                {
                  width: dot.size,
                  height: dot.size,
                  backgroundColor: dot.color,
                  animationDelay: dot.delay,
                  '--sx': dot.x,
                  '--sy': dot.y,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0B192C]">
          {title ?? t.updatedExclaim}
        </h3>
        <p className="mt-1.5 text-[15px] font-bold leading-snug text-[#475569]">{subtitle}</p>

        <div className="mt-5 flex w-full items-center justify-center">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-emerald-600 px-6 py-2 text-sm font-extrabold text-white transition-all hover:bg-emerald-700 active:scale-95"
          >
            {t.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
