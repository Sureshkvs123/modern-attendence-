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
            ? 'border border-[#DCD3FD]/30 bg-white/[0.08] text-white hover:bg-white/15'
            : 'border border-white/10 bg-white/[0.04] text-zinc-400 hover:bg-white/10'
          : !reduced
            ? 'border-2 border-[#CFC3FC] bg-[#F5F2FF] text-[#281E5C]'
            : 'border-2 border-[#CFCFD9] bg-white text-[#4A4A55]'
      }`}
      title="Toggle smooth UI animations on or off"
    >
      <span className="inline-flex items-center gap-2">
        <Sparkles className="h-4 w-4 shrink-0 text-[#38BDF8]" />
        <span>{t.animations}</span>
      </span>
      <span
        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
          isDark
            ? !reduced
              ? 'bg-[#DCD3FD] text-[#141417]'
              : 'bg-white/10 text-zinc-300'
            : !reduced
              ? 'bg-[#141417] text-white'
              : 'bg-[#F2F3F7] text-[#4A4A55]'
        }`}
      >
        {reduced ? t.off : t.on}
      </span>
    </button>
  );
}
