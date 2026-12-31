import { useState } from 'react';
import { Clock, Minus, Plus, Sun } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { formatLocalizedMemberCount } from '../lib/i18n';

interface DualAttendancePickerProps {
  fullDayCount: number;
  halfDayCount: number;
  absentCount: number;
  maxQuick?: number;
  onChangeFullDay: (next: number) => void;
  onChangeHalfDay: (next: number) => void;
  onChangeAbsent: (next: number) => void;
}

/**
 * Tactile 3D 1-tap attendance selector supporting Full Day, Half Day, and Absent counts
 * on the same day, localized across EN / Tamil / Hindi / Malayalam / Telugu.
 */
export function DualAttendancePicker({
  fullDayCount,
  halfDayCount,
  absentCount,
  maxQuick = 11,
  onChangeFullDay,
  onChangeHalfDay,
  onChangeAbsent,
}: DualAttendancePickerProps) {
  const { t } = useLanguage();
  const [fullPop, setFullPop] = useState(0);
  const [halfPop, setHalfPop] = useState(0);

  const totalButtons = maxQuick > 11 ? 18 : 12;
  const quickNums = Array.from({ length: totalButtons }, (_, i) => i);
  const totalPresent = fullDayCount + halfDayCount;

  const setFull = (val: number) => {
    onChangeFullDay(Math.max(0, Math.min(2000, val)));
    setFullPop((k) => k + 1);
  };

  const setHalf = (val: number) => {
    onChangeHalfDay(Math.max(0, Math.min(2000, val)));
    setHalfPop((k) => k + 1);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* SECTION 1: FULL DAY MEMBERS (Ocean Blue 3D Keys) */}
      <div className="rounded-[20px] border-2 border-[#CFE6F5] bg-[#F5FAFE] p-3.5 sm:rounded-[22px] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0273A8] text-white shadow-sm">
              <Sun className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-extrabold text-[#0B192C]">{t.fullDayMembers}</p>
              <p className="text-xs font-semibold text-[#3B556E]">{t.fullDayHint}</p>
            </div>
          </div>

          <span
            key={fullPop}
            className="wt-slot-flip rounded-full bg-[#0273A8] px-4 py-1.5 text-sm font-extrabold text-white tabular-nums"
          >
            {fullDayCount} {t.fullDay}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 p-0.5 sm:grid-cols-6 sm:gap-2.5 sm:p-1">
          {quickNums.map((num) => {
            const active = fullDayCount === num;
            return (
              <button
                key={active ? `f-${num}-${fullPop}` : `f-${num}`}
                type="button"
                onClick={() => setFull(num)}
                className={`wt-key-3d flex min-h-[46px] items-center justify-center rounded-xl text-base font-extrabold transition-all duration-150 tabular-nums sm:min-h-[50px] sm:rounded-2xl sm:text-lg ${
                  active
                    ? 'wt-ripple-wave bg-[#0273A8] text-white ring-2 ring-[#025B87] ring-offset-2'
                    : 'border-2 border-[#CDE3F2] bg-white text-[#0B192C] hover:-translate-y-0.5 hover:border-[#0273A8] hover:bg-[#EAF5FC]'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFull(fullDayCount - 1)}
            className="wt-key-3d flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#CDE3F2] bg-white text-[#0B192C] transition-all hover:bg-[#EAF5FC]"
            aria-label="Decrease Full Day members"
          >
            <Minus className="h-5 w-5" />
          </button>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={String(fullDayCount)}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '');
              setFull(digits === '' ? 0 : Number.parseInt(digits, 10));
            }}
            aria-label={t.fullDayMembers}
            className="h-12 w-full rounded-2xl border-2 border-[#B8D8EE] bg-white text-center text-2xl font-extrabold text-[#0B192C] focus:border-[#0273A8] focus:outline-none tabular-nums"
          />
          <button
            type="button"
            onClick={() => setFull(fullDayCount + 1)}
            className="wt-key-3d flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0273A8] text-white transition-all hover:bg-[#025B87]"
            aria-label="Increase Full Day members"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* SECTION 2: HALF DAY MEMBERS (Warm Orange 3D Keys) */}
      <div className="rounded-[20px] border-2 border-[#FAD8B8] bg-[#FFF9F2] p-3.5 sm:rounded-[22px] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F58220] text-white shadow-sm">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-extrabold text-[#0B192C]">{t.halfDayMembers}</p>
              <p className="text-xs font-semibold text-[#7A4414]">{t.halfDayHint}</p>
            </div>
          </div>

          <span
            key={halfPop}
            className="wt-slot-flip rounded-full bg-[#F58220] px-4 py-1.5 text-sm font-extrabold text-white tabular-nums"
          >
            {halfDayCount} {t.halfDay}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 p-0.5 sm:grid-cols-6 sm:gap-2.5 sm:p-1">
          {quickNums.map((num) => {
            const active = halfDayCount === num;
            return (
              <button
                key={active ? `h-${num}-${halfPop}` : `h-${num}`}
                type="button"
                onClick={() => setHalf(num)}
                className={`wt-key-3d flex min-h-[46px] items-center justify-center rounded-xl text-base font-extrabold transition-all duration-150 tabular-nums sm:min-h-[50px] sm:rounded-2xl sm:text-lg ${
                  active
                    ? 'wt-ripple-wave bg-[#F58220] text-white ring-2 ring-[#C9620F] ring-offset-2'
                    : 'border-2 border-[#F8D8B8] bg-white text-[#0B192C] hover:-translate-y-0.5 hover:border-[#F58220] hover:bg-[#FFF1E3]'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setHalf(halfDayCount - 1)}
            className="wt-key-3d flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#F8D8B8] bg-white text-[#8C450B] transition-all hover:bg-[#FFF1E3]"
            aria-label="Decrease Half Day members"
          >
            <Minus className="h-5 w-5" />
          </button>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={String(halfDayCount)}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '');
              setHalf(digits === '' ? 0 : Number.parseInt(digits, 10));
            }}
            aria-label={t.halfDayMembers}
            className="h-12 w-full rounded-2xl border-2 border-[#F8D8B8] bg-white text-center text-2xl font-extrabold text-[#0B192C] focus:border-[#F58220] focus:outline-none tabular-nums"
          />
          <button
            type="button"
            onClick={() => setHalf(halfDayCount + 1)}
            className="wt-key-3d flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F58220] text-white transition-all hover:bg-[#D96B0F]"
            aria-label="Increase Half Day members"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* COMBINED LIVE PRESENT & ABSENT SUMMARY STRIP */}
      <div className="flex flex-col gap-3 rounded-2xl bg-[#0B192C] px-4 py-4 text-white shadow-md sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-bold sm:justify-start">
          <span className="rounded-full bg-[#0273A8] px-3 py-1 text-white tabular-nums">
            {fullDayCount} {t.fullDay}
          </span>
          <span className="text-zinc-400">+</span>
          <span className="rounded-full bg-[#F58220] px-3 py-1 text-white tabular-nums">
            {halfDayCount} {t.halfDay}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end sm:gap-3">
          <div className="rounded-full bg-emerald-500/20 px-3.5 py-1.5 text-sm font-extrabold text-emerald-300 ring-1 ring-emerald-400/40 tabular-nums">
            {t.presentLabel}: {formatLocalizedMemberCount(totalPresent, t)}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-1 ring-1 ring-rose-400/40">
            <span className="pl-1 text-xs font-extrabold text-rose-200">{t.absentLabel}:</span>
            <button
              type="button"
              onClick={() => onChangeAbsent(Math.max(0, absentCount - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 active:scale-95"
              aria-label="Decrease Absent count"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[26px] text-center text-sm font-extrabold text-rose-100 tabular-nums">
              {absentCount}
            </span>
            <button
              type="button"
              onClick={() => onChangeAbsent(Math.min(2000, absentCount + 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500 text-white hover:bg-rose-600 active:scale-95"
              aria-label="Increase Absent count"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
