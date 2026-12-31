import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const MOTION_KEY = 'worktrack_reduce_motion';

export function MotionToggle({ variant = 'dark' }: { variant?: 'dark' | 'light' }) {
  const { t } = useLanguage();
  const [reduced, setReduced] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(MOTION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('wt-reduce-motion', reduced);
    try {
      window.sessionStorage.setItem(MOTION_KEY, String(reduced));
    } catch {
      // ignore
    }
  }, [reduced]);

  const isDark = variant === 'dark';

  return (
    <button
      type="button"
      onClick={() => setReduced((v) => !v)}
      aria-pressed={!reduced}
      className={`inline-flex min-h-[42px] items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-[13px] font-bold transition-all ${
        isDark
          ? !reduced
            ? 'border border-[#38BDF8]/30 bg-white/[0.08] text-white hover:bg-white/15'
            : 'border border-white/10 bg-white/[0.04] text-slate-400 hover:bg-white/10'
          : !reduced
            ? 'border-2 border-[#B3DAF0] bg-[#EDF7FD] text-[#02547D]'
            : 'border-2 border-[#D2DFEE] bg-white text-[#475569]'
      }`}
      title="Toggle smooth UI animations on or off"
    >
      <span className="inline-flex items-center gap-2">
        <Sparkles className="h-4 w-4 shrink-0 text-[#FDBA74]" />
        <span>{t.animations}</span>
      </span>
      <span
        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
          isDark
            ? !reduced
              ? 'bg-[#0273A8] text-white ring-1 ring-[#38BDF8]/40'
              : 'bg-white/10 text-slate-300'
            : !reduced
              ? 'bg-[#0273A8] text-white'
              : 'bg-[#F4F7FB] text-[#475569]'
        }`}
      >
        {reduced ? t.off : t.on}
      </span>
    </button>
  );
}
