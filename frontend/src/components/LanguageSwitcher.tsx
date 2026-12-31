import { Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { LANGUAGE_OPTIONS } from '../lib/i18n';

interface LanguageSwitcherProps {
  variant?: 'bar' | 'dark' | 'light';
  className?: string;
}

/**
 * Modern frosted-glass 5-language selector (English · தமிழ் · हिन्दी · മലയാളം · తెలుగు)
 * styled in WorkTrack's Brand Ocean Blue & Warm Orange executive theme.
 */
export function LanguageSwitcher({ variant = 'bar', className = '' }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useLanguage();

  if (variant === 'dark') {
    return (
      <div
        className={`rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.03] p-2.5 backdrop-blur-md ${className}`}
      >
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-300">
            <Globe className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>{t.language}</span>
          </span>
          <span className="rounded-full bg-[#F58220]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#FDBA74] ring-1 ring-[#F58220]/30">
            5
          </span>
        </div>

        {/* Balanced 3-top + 2-bottom layout so Malayalam & Telugu never clip with "..." */}
        <div className="space-y-1.5">
          <div className="grid grid-cols-3 gap-1.5">
            {LANGUAGE_OPTIONS.slice(0, 3).map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  aria-pressed={active}
                  className={`relative flex min-h-[34px] items-center justify-center gap-1 rounded-xl px-2 py-1 text-[11.5px] font-extrabold transition-all duration-200 active:scale-95 ${
                    active
                      ? 'wt-btn-sheen bg-gradient-to-r from-[#0273A8] via-[#0284C7] to-[#F58220] text-white shadow-[0_6px_18px_-4px_rgba(2,115,168,0.75)] ring-1 ring-white/30'
                      : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.14] hover:text-white'
                  }`}
                  title={opt.englishName}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FEF08A] shadow-[0_0_6px_#FDBA74]"
                    />
                  )}
                  <span className="whitespace-nowrap">{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {LANGUAGE_OPTIONS.slice(3).map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  aria-pressed={active}
                  className={`relative flex min-h-[34px] items-center justify-center gap-1 rounded-xl px-2.5 py-1 text-[11.5px] font-extrabold transition-all duration-200 active:scale-95 ${
                    active
                      ? 'wt-btn-sheen bg-gradient-to-r from-[#0273A8] via-[#0284C7] to-[#F58220] text-white shadow-[0_6px_18px_-4px_rgba(2,115,168,0.75)] ring-1 ring-white/30'
                      : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.14] hover:text-white'
                  }`}
                  title={opt.englishName}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FEF08A] shadow-[0_0_6px_#FDBA74]"
                    />
                  )}
                  <span className="whitespace-nowrap">{opt.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-[24px] border border-[#D8E5F2] bg-white/95 p-1.5 shadow-[0_10px_28px_-14px_rgba(11,25,44,0.16)] backdrop-blur-xl sm:rounded-full ${className}`}
      role="group"
      aria-label="Choose language"
    >
      {/* Brand Ocean & Warm Glow Globe Pill */}
      <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EAF5FC] to-[#FFF4EA] px-2.5 text-xs font-extrabold text-[#025B87] ring-1 ring-[#C5E0F3] sm:h-9 sm:px-3">
        <Globe className="h-3.5 w-3.5 text-[#0273A8]" />
        <span className="hidden sm:inline">{t.language}</span>
      </span>

      <span aria-hidden="true" className="mx-0.5 hidden h-5 w-px bg-[#DDE7F2] sm:inline-block" />

      {LANGUAGE_OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={active ? `${opt.code}-active` : opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            aria-pressed={active}
            className={`relative inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-extrabold transition-all duration-200 active:scale-95 sm:min-h-[38px] sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-[13px] ${
              active
                ? 'wt-pop-spring wt-btn-sheen bg-gradient-to-r from-[#0B192C] via-[#025B87] to-[#0273A8] text-white shadow-[0_8px_20px_-6px_rgba(2,115,168,0.60)] ring-2 ring-[#7DD3FC]/55'
                : 'bg-transparent text-slate-600 hover:-translate-y-0.5 hover:bg-[#EAF5FC] hover:text-[#025B87]'
            }`}
            title={opt.englishName}
          >
            {active && (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#FB923C] shadow-[0_0_8px_#F58220]"
              />
            )}
            <span>{opt.nativeLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
