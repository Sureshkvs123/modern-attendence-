import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarDays, Check, CheckCircle2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAutoDailyRollover } from '../../hooks/useAutoDailyRollover';
import { useLiveUpdates } from '../../hooks/useLiveUpdates';
import { apiFetch } from '../../lib/api';
import { formatDisplayDate, formatLongDate } from '../../lib/format';
import { formatLocalizedMemberCount, formatLocalizedSplit } from '../../lib/i18n';
import type { AttendanceRecordRow, HeadDashboardResponse } from '../../types';
import { DualAttendancePicker } from '../../components/DualAttendancePicker';
import { HeadLayout } from '../../components/HeadLayout';
import { SaveTickOverlay } from '../../components/SaveTickOverlay';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/StatusStates';
import { CelebrationCheck } from '../../components/UniqueMotion';

export function HeadDashboardPage() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const [dashboard, setDashboard] = useState<HeadDashboardResponse | null>(null);
  const [history, setHistory] = useState<AttendanceRecordRow[]>([]);
  const [activeTeamId, setActiveTeamId] = useState('');

  const [fullDayCount, setFullDayCount] = useState(0);
  const [halfDayCount, setHalfDayCount] = useState(0);
  const [absentCount, setAbsentCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [tickPopup, setTickPopup] = useState<{ title: string; subtitle: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const btnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressSseUntilRef = useRef(0);

  useEffect(() => {
    return () => {
      if (btnTimerRef.current) clearTimeout(btnTimerRef.current);
    };
  }, []);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [dashData, histData] = await Promise.all([
        apiFetch<HeadDashboardResponse>('/head/dashboard'),
        apiFetch<{ history: AttendanceRecordRow[] }>('/head/history'),
      ]);
      setDashboard(dashData);
      setHistory(histData.history);

      setActiveTeamId((prev) => {
        if (prev && dashData.assignedTeams.some((t) => t.id === prev)) {
          return prev;
        }
        return dashData.assignedTeams[0]?.id ?? '';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your team.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    void loadData();
  }, [loadData]);

  // Real-time bidirectional sync whenever Admin updates teams or attendance
  useLiveUpdates(() => {
    if (Date.now() < suppressSseUntilRef.current) return;
    void loadData();
  });

  // Automatically reset to fresh unmarked attendance when a new day begins
  useAutoDailyRollover(() => {
    setSuccessMsg(null);
    setTickPopup(null);
    void loadData();
  });

  const selectedTeam = dashboard?.assignedTeams.find((t) => t.id === activeTeamId) ?? null;
  const selectedTeamId = selectedTeam?.id ?? null;
  const selectedSummary = dashboard?.summaries.find((s) => s.teamId === activeTeamId) ?? null;

  useEffect(() => {
    if (!selectedTeamId) return;
    if (selectedSummary?.todayMarkedAt) {
      setFullDayCount(selectedSummary.todayFullDayCount);
      setHalfDayCount(selectedSummary.todayHalfDayCount);
      setAbsentCount(selectedSummary.todayAbsentCount);
    } else {
      // Fresh new day starts cleanly at 0 until Team Head marks today's attendance
      setFullDayCount(0);
      setHalfDayCount(0);
      setAbsentCount(0);
    }
  }, [
    selectedTeamId,
    selectedSummary?.todayMarkedAt,
    selectedSummary?.todayFullDayCount,
    selectedSummary?.todayHalfDayCount,
    selectedSummary?.todayAbsentCount,
  ]);

  const handleSelectTeam = (teamId: string) => {
    setActiveTeamId(teamId);
    setSuccessMsg(null);
    setError(null);
  };

  const totalPresent = fullDayCount + halfDayCount;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;
    if (totalPresent === 0 && absentCount === 0) {
      setError(t.enterCountBeforeSave);
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      suppressSseUntilRef.current = Date.now() + 900;
      await apiFetch('/head/attendance', {
        method: 'POST',
        body: {
          teamId: selectedTeam.id,
          fullDayCount,
          halfDayCount,
          absentCount,
        },
      });
      const splitStr = formatLocalizedSplit(fullDayCount, halfDayCount, t);
      const totalStr = formatLocalizedMemberCount(totalPresent, t);
      setSuccessMsg(`${t.updatedExclaim} ${selectedTeam.name}: ${splitStr} (${totalStr})`);
      setTickPopup({
        title: t.updatedExclaim,
        subtitle: `${selectedTeam.name}: ${splitStr} (${totalStr})`,
      });
      setJustUpdated(true);
      if (btnTimerRef.current) clearTimeout(btnTimerRef.current);
      btnTimerRef.current = setTimeout(() => setJustUpdated(false), 1800);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <HeadLayout>
      <div className="wt-fade-up mx-auto max-w-3xl space-y-6">
        <SaveTickOverlay
          open={Boolean(tickPopup)}
          title={tickPopup?.title ?? t.updatedExclaim}
          subtitle={tickPopup?.subtitle ?? ''}
          onClose={() => setTickPopup(null)}
        />

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        {successMsg && (
          <div className="wt-slide-down flex items-center gap-3 rounded-[24px] border-2 border-emerald-400 bg-emerald-600 p-5 text-white shadow-elevated">
            <CelebrationCheck sizeClass="h-9 w-9" />
            <div>
              <p className="text-lg font-extrabold leading-snug">{successMsg}</p>
              <p className="mt-0.5 text-sm font-semibold text-emerald-100">{t.sentToAdminNote}</p>
            </div>
          </div>
        )}

        {loading && !dashboard ? (
          <LoadingState label={t.loadingData} />
        ) : dashboard && dashboard.assignedTeams.length === 0 ? (
          <EmptyState title={t.noTeamAssignedTitle} description={t.noTeamAssignedDesc} />
        ) : dashboard && selectedTeam ? (
          <>
            {dashboard.assignedTeams.length > 1 && (
              <div className="flex flex-wrap gap-2.5">
                {dashboard.assignedTeams.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTeam(t.id)}
                    className={`min-h-[48px] rounded-full px-5 py-2.5 text-base font-extrabold transition-all duration-150 active:scale-95 ${
                      t.id === activeTeamId
                        ? 'bg-[#0B192C] text-white shadow-sm'
                        : 'border-2 border-[#D2DFEE] bg-white text-[#0B192C] hover:border-[#0273A8]/50 hover:bg-[#EAF5FC]'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}

            {/* Team Head Dual Full Day + Half Day Attendance Card */}
            <form onSubmit={handleSubmit} className="wt-card overflow-hidden">
              <div className="wt-hero-card border-b border-[#CBE3F4] px-4 py-4 sm:px-6 sm:py-5">
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#025B87] ring-1 ring-[#CBE3F4]">
                        {selectedTeam.departmentName}
                      </span>
                      {user?.fullName && (
                        <span className="inline-flex rounded-full bg-[#0B192C] px-3.5 py-1 text-xs font-bold text-[#FDBA74]">
                          {t.teamHeadBadge}: {user.fullName}
                        </span>
                      )}
                    </div>
                    <h1 className="mt-2 text-[28px] font-extrabold tracking-tight text-[#0B192C]">
                      {selectedTeam.name}
                    </h1>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#475569]">
                      <CalendarDays className="h-4 w-4 text-[#0273A8]" />
                      {formatLongDate(dashboard.date, lang)}
                    </p>
                  </div>

                  {selectedSummary?.todayMarkedAt && (
                    <div className="wt-pop-spring rounded-2xl bg-emerald-700 px-4 py-2.5 text-center text-white shadow-sm">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                        {t.savedToday}
                      </p>
                      <p className="text-lg font-extrabold tabular-nums">
                        {formatLocalizedSplit(
                          selectedSummary.todayFullDayCount,
                          selectedSummary.todayHalfDayCount,
                          t
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="h-2 w-full bg-[#E2EFF8]">
                <div
                  className="wt-progress-fill h-full bg-gradient-to-r from-[#0273A8] via-[#0EA5E9] to-[#F58220]"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((totalPresent / Math.max(1, selectedTeam.totalStrength)) * 100)
                    )}%`,
                  }}
                />
              </div>

              <div className="space-y-4 p-3.5 sm:space-y-5 sm:p-6">
                <DualAttendancePicker
                  fullDayCount={fullDayCount}
                  halfDayCount={halfDayCount}
                  absentCount={absentCount}
                  maxQuick={selectedTeam.totalStrength}
                  onChangeFullDay={(n) => {
                    setFullDayCount(n);
                    setAbsentCount(Math.max(0, selectedTeam.totalStrength - (n + halfDayCount)));
                    setSuccessMsg(null);
                  }}
                  onChangeHalfDay={(n) => {
                    setHalfDayCount(n);
                    setAbsentCount(Math.max(0, selectedTeam.totalStrength - (fullDayCount + n)));
                    setSuccessMsg(null);
                  }}
                  onChangeAbsent={(n) => {
                    setAbsentCount(n);
                    setSuccessMsg(null);
                  }}
                />

                <div className="sticky bottom-3 z-20 pt-1 sm:static sm:pt-0">
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`wt-btn-sheen flex min-h-[62px] w-full items-center justify-center gap-3 rounded-full px-5 py-3.5 text-base font-extrabold text-white shadow-xl transition-all duration-150 hover:-translate-y-0.5 hover:shadow-2xl active:translate-y-0 active:scale-[0.97] disabled:opacity-60 sm:min-h-[70px] sm:px-6 sm:py-4 sm:text-xl ${
                      justUpdated
                        ? 'bg-emerald-500 shadow-emerald-500/35'
                        : 'bg-emerald-600 shadow-emerald-600/30 hover:bg-emerald-700'
                    }`}
                  >
                    {justUpdated ? (
                      <>
                        <Check className="wt-check-bounce h-7 w-7 shrink-0 sm:h-8 sm:w-8" strokeWidth={3} />
                        <span>{t.updatedExclaim}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" strokeWidth={2.5} />
                        <span className="truncate">
                          {submitting
                            ? t.savingBtn
                            : `${t.updateBtn} — ${formatLocalizedSplit(fullDayCount, halfDayCount, t)}`}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Recent Days History */}
            <div className="wt-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#E2EAF4] px-4 py-3.5 sm:px-6 sm:py-4">
                <h2 className="text-base font-extrabold text-[#0B192C]">{t.recentDays}</h2>
                <button
                  type="button"
                  onClick={() => void loadData()}
                  className="wt-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t.refreshBtn}
                </button>
              </div>

              {history.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title={t.noAttendanceSavedYet}
                    description={t.tapAboveToSaveDesc}
                  />
                </div>
              ) : (
                <div className="divide-y divide-[#EEF3F8]">
                  {history.slice(0, 14).map((row) => (
                    <div
                      key={row.id}
                      className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-[#F8FBFE] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6 sm:py-4"
                    >
                      <div>
                        <p className="text-base font-extrabold text-[#0B192C]">
                          {formatDisplayDate(row.sessionDate, lang)}
                        </p>
                        <p className="text-sm font-semibold text-[#52657A]">{row.teamName}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {row.fullDayCount > 0 && (
                          <span className="rounded-full bg-[#0273A8] px-3 py-1 text-xs font-extrabold text-white tabular-nums">
                            {row.fullDayCount} {t.fullDay}
                          </span>
                        )}
                        {row.halfDayCount > 0 && (
                          <span className="rounded-full bg-[#FFF3E8] px-3 py-1 text-xs font-extrabold text-[#C2590A] tabular-nums">
                            {row.halfDayCount} {t.halfDay}
                          </span>
                        )}
                        <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-extrabold text-emerald-900 tabular-nums">
                          {t.presentLabel}: {row.workersPresent}
                        </span>
                        <span className="rounded-full bg-rose-100 px-3.5 py-1 text-sm font-extrabold text-rose-800 tabular-nums">
                          {t.absentLabel}: {row.absentCount}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </HeadLayout>
  );
}
