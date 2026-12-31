import { useEffect, useState } from 'react';
import { Type } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const TEXT_SIZE_KEY = 'worktrack_large_text';

export function TextSizeToggle({ variant = 'dark' }: { variant?: 'dark' | 'light' }) {
  const { t } = useLanguage();
  const [large, setLarge] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(TEXT_SIZE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('wt-large-text', large);
    try {
      window.sessionStorage.setItem(TEXT_SIZE_KEY, String(large));
    } catch {
      // ignore
    }
  }, [large]);

  const isDark = variant === 'dark';

  return (
    <button
      type="button"
      onClick={() => setLarge((v) => !v)}
      aria-pressed={large}
      className={`inline-flex min-h-[42px] items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-[13px] font-bold transition-all ${
        isDark
          ? large
            ? 'bg-[#DCD3FD] text-[#141417]'
            : 'border border-white/15 bg-white/[0.08] text-white hover:bg-white/15'
          : large
            ? 'border-2 border-[#654CD6] bg-[#ECE6FF] text-[#281E5C]'
            : 'border-2 border-[#CFCFD9] bg-white text-[#141417] hover:bg-[#F5F5FA]'
      }`}
      title="Switch between Normal and Extra Large readable text"
    >
      <span className="inline-flex items-center gap-2">
        <Type className="h-4 w-4 shrink-0" />
        <span>{t.textSize}</span>
      </span>
      <span
        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
          isDark
            ? large
              ? 'bg-[#141417] text-white'
              : 'bg-white/15 text-[#DCD3FD]'
            : large
              ? 'bg-[#141417] text-white'
              : 'bg-[#F2F3F7] text-[#141417]'
        }`}
      >
        {large ? t.largeText : t.normal}
      </span>
    </button>
  );
}
