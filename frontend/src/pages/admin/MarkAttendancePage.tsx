import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, Check, ClipboardCheck, Trash2, Users } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAutoDailyRollover } from '../../hooks/useAutoDailyRollover';
import { useLiveUpdates } from '../../hooks/useLiveUpdates';
import { apiFetch } from '../../lib/api';
import { formatDisplayDate, formatLongDate, getLocalTodayIso } from '../../lib/format';
import { formatLocalizedMemberCount, formatLocalizedSplit } from '../../lib/i18n';
import type { DashboardResponse, Department, Team } from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { DualAttendancePicker } from '../../components/DualAttendancePicker';
import { SaveTickOverlay } from '../../components/SaveTickOverlay';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/StatusStates';
import { CelebrationCheck } from '../../components/UniqueMotion';

export function MarkAttendancePage() {
  const { lang, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialDate = searchParams.get('date') || getLocalTodayIso();
  const initialTeamId = searchParams.get('teamId') || '';

  const [date, setDate] = useState(initialDate);
  const [departmentId, setDepartmentId] = useState('');
  const [teamId, setTeamId] = useState(initialTeamId);
  const [fullDayCount, setFullDayCount] = useState(0);
  const [halfDayCount, setHalfDayCount] = useState(0);
  const [absentCount, setAbsentCount] = useState(0);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<{
    message: string;
    undoActionId?: string;
  } | null>(null);
  const [tickPopup, setTickPopup] = useState<{
    title: string;
    subtitle: string;
    undoActionId?: string;
  } | null>(null);

  const suppressSseUntilRef = useRef(0);
  const justUpdatedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (justUpdatedTimerRef.current) clearTimeout(justUpdatedTimerRef.current);
    };
  }, []);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [deptRes, teamRes, dashRes] = await Promise.all([
        apiFetch<{ departments: Department[] }>('/admin/departments'),
        apiFetch<{ teams: Team[] }>('/admin/teams?onlyActive=true'),
        apiFetch<DashboardResponse>(`/admin/dashboard?date=${encodeURIComponent(date)}`),
      ]);
      setDepartments(deptRes.departments);
      setTeams(teamRes.teams);
      setDashboard(dashRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load teams.');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    setLoading(true);
    void loadData();
  }, [loadData]);

  useLiveUpdates(() => {
    if (Date.now() < suppressSseUntilRef.current) return;
    void loadData();
  });

  // Automatically switch to the brand-new day at midnight / next morning
  useAutoDailyRollover((newToday, prevToday) => {
    setDate((current) => (current === prevToday ? newToday : current));
    setSavedNotice(null);
  });

  const filteredSummaries = useMemo(() => {
    const all = dashboard?.teamSummaries ?? [];
    if (!departmentId) return all;
    return all.filter((t) => t.departmentId === departmentId);
  }, [dashboard, departmentId]);

  useEffect(() => {
    if (!dashboard || filteredSummaries.length === 0) return;
    const stillVisible = filteredSummaries.some((s) => s.teamId === teamId);
    if (!stillVisible) {
      const firstPending = filteredSummaries.find((s) => !s.todayMarkedAt);
      const nextId = (firstPending ?? filteredSummaries[0]!).teamId;
      setTeamId(nextId);
    }
  }, [dashboard, filteredSummaries, teamId]);

  const selectedTeam = teams.find((t) => t.id === teamId) ?? null;
  const selectedTeamId = selectedTeam?.id ?? null;
  const selectedSummary = dashboard?.teamSummaries.find((s) => s.teamId === teamId) ?? null;

  useEffect(() => {
    if (!selectedTeamId) return;
    if (selectedSummary?.todayMarkedAt) {
      setFullDayCount(selectedSummary.todayFullDayCount);
      setHalfDayCount(selectedSummary.todayHalfDayCount);
      setAbsentCount(selectedSummary.todayAbsentCount);
    } else {
      // Fresh unmarked day always starts cleanly at 0 (never carries yesterday's counts)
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
    date,
  ]);

  const handleChooseTeam = (nextTeamId: string) => {
    setTeamId(nextTeamId);
    setSavedNotice(null);
    setError(null);
  };

  const totalPresent = fullDayCount + halfDayCount;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) {
      setError(t.selectTeam);
      return;
    }
    if (totalPresent === 0 && absentCount === 0) {
      setError(t.enterCountBeforeSave);
      return;
    }

    setSubmitting(true);
    setError(null);
    setSavedNotice(null);
    try {
      suppressSseUntilRef.current = Date.now() + 900;
      const res = await apiFetch<{ undoActionId?: string }>('/admin/attendance', {
        method: 'POST',
        body: {
          teamId: selectedTeam.id,
          attendanceDate: date,
          fullDayCount,
          halfDayCount,
          absentCount,
        },
      });
      const splitStr = formatLocalizedSplit(fullDayCount, halfDayCount, t);
      const totalStr = formatLocalizedMemberCount(totalPresent, t);
      setSavedNotice({
        message: `${selectedTeam.name}: ${splitStr} (${totalStr}) · ${formatDisplayDate(date, lang)}`,
        undoActionId: res.undoActionId,
      });
      setTickPopup({
        title: selectedSummary?.todayMarkedAt ? t.updatedExclaim : t.savedExclaim,
        subtitle: `${selectedTeam.name}: ${splitStr} (${totalStr})`,
        undoActionId: res.undoActionId,
      });
      setJustUpdated(true);
      if (justUpdatedTimerRef.current) clearTimeout(justUpdatedTimerRef.current);
      justUpdatedTimerRef.current = setTimeout(() => setJustUpdated(false), 1800);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearTodayEntry = async () => {
    if (!selectedTeam || !selectedSummary?.todayRecordId) return;
    setClearing(true);
    setError(null);
    try {
      suppressSseUntilRef.current = Date.now() + 900;
      const delRes = await apiFetch<{ undoActionId?: string }>(
        `/admin/records/${selectedSummary.todayRecordId}`,
        { method: 'DELETE' }
      );
      setSavedNotice({
        message: `${t.deleteBtn}: ${selectedTeam.name} (${formatDisplayDate(date, lang)})`,
        undoActionId: delRes.undoActionId,
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete entry.');
    } finally {
      setClearing(false);
    }
  };

  return (
    <AdminLayout title={t.navMarkAttendance} subtitle={t.markPageSubtitle}>
      <div className="space-y-5">
        <SaveTickOverlay
          open={Boolean(tickPopup)}
          title={tickPopup?.title ?? t.updatedExclaim}
          subtitle={tickPopup?.subtitle ?? ''}
          onClose={() => setTickPopup(null)}
        />

        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        {savedNotice && (
          <div className="wt-slide-down flex items-center gap-3 rounded-[22px] border-2 border-emerald-400 bg-emerald-600 px-5 py-4 text-white shadow-elevated">
            <CelebrationCheck sizeClass="h-6 w-6" />
            <span className="text-base font-extrabold">{savedNotice.message}</span>
          </div>
        )}

        {loading && !dashboard ? (
          <LoadingState label={t.loadingData} />
        ) : teams.length === 0 ? (
          <div className="wt-card p-8 text-center">
            <EmptyState title={t.noTeamsFound} description={t.noTeamsDesc} />
            <Link to="/admin/teams" className="wt-btn-primary mt-5 inline-flex">
              <Users className="h-5 w-5 text-[#7DD3FC]" />
              {t.addFirstTeam}
            </Link>
          </div>
        ) : (
          <>
            {/* Top Bar: Date + Group Filter */}
            <div className="wt-card flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-[#0273A8]" />
                  <input
                    id="mark-date"
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value || dashboard?.serverToday || getLocalTodayIso());
                      setSavedNotice(null);
                    }}
                    aria-label="Attendance date"
                    className="wt-input w-48 pl-11"
                  />
                </div>
                {dashboard && date !== dashboard.serverToday && (
                  <button
                    type="button"
                    onClick={() => setDate(dashboard.serverToday)}
                    className="rounded-full bg-[#E8F4FA] px-4 py-2 text-sm font-extrabold text-[#025B87] transition-colors hover:bg-[#D2EBF8]"
                  >
                    {t.backToToday}
                  </button>
                )}
              </div>

              {departments.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDepartmentId('')}
                    className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-bold transition-all ${
                      departmentId === ''
                        ? 'bg-[#0B192C] text-white shadow-sm'
                        : 'bg-[#EEF4FA] text-[#475569] hover:bg-[#E6F4FC] hover:text-[#025B87]'
                    }`}
                  >
                    {t.allGroups}
                  </button>
                  {departments.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDepartmentId(d.id)}
                      className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-bold transition-all ${
                        departmentId === d.id
                          ? 'bg-[#0B192C] text-white shadow-sm'
                          : 'bg-[#EEF4FA] text-[#475569] hover:bg-[#E6F4FC] hover:text-[#025B87]'
                      }`}
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* STEP 1: Team List */}
              <div className="wt-card p-5 lg:col-span-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#0273A8]">
                      {t.step1}
                    </span>
                    <h2 className="text-lg font-extrabold text-[#0B192C]">{t.selectTeam}</h2>
                  </div>
                  <span className="wt-pill-lavender tabular-nums">
                    {filteredSummaries.length}{' '}
                    {filteredSummaries.length === 1 ? t.teamSingular : t.teamPlural}
                  </span>
                </div>

                {filteredSummaries.length === 0 ? (
                  <EmptyState title={t.noTeamsInGroup} description={t.noTeamsInGroupDesc} />
                ) : (
                  <div className="max-h-[640px] space-y-2.5 overflow-y-auto pr-0.5">
                    {filteredSummaries.map((team, idx) => {
                      const selected = team.teamId === teamId;
                      const isMarked = Boolean(team.todayMarkedAt);
                      return (
                        <button
                          key={team.teamId}
                          type="button"
                          onClick={() => handleChooseTeam(team.teamId)}
                          style={{ animationDelay: `${Math.min(idx * 45, 270)}ms` }}
                          className={`wt-stagger-item flex w-full items-center justify-between gap-3 rounded-[20px] p-4 text-left transition-all duration-150 active:scale-[0.985] ${
                            selected
                              ? 'border-2 border-[#0273A8] bg-[#EAF5FC] shadow-sm'
                              : 'border-2 border-[#DCE7F3] bg-[#F8FBFE] hover:-translate-y-0.5 hover:border-[#8CC9EE] hover:bg-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-base font-extrabold text-[#0B192C]">
                              {team.teamName}
                            </p>
                            <p className="text-xs font-semibold text-[#52657A]">
                              {isMarked
                                ? formatLocalizedSplit(
                                    team.todayFullDayCount,
                                    team.todayHalfDayCount,
                                    t
                                  )
                                : team.departmentName}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold tabular-nums ${
                              isMarked
                                ? 'bg-emerald-700 text-white'
                                : 'bg-white text-[#475569] ring-1 ring-[#CBD7E6]'
                            }`}
                          >
                            {isMarked
                              ? formatLocalizedMemberCount(team.presentToday, t)
                              : t.notMarkedBadge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* STEP 2: Dual Full Day + Half Day Count Pads */}
              <div className="lg:col-span-8">
                {selectedTeam ? (
                  <form onSubmit={handleSubmit} className="wt-card overflow-hidden">
                    <div className="wt-hero-card flex flex-wrap items-center justify-between gap-3 border-b border-[#CBE3F4] px-6 py-5">
                      <div className="relative z-10">
                        <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#025B87] ring-1 ring-[#CBE3F4]">
                          {selectedTeam.departmentName}
                        </span>
                        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B192C]">
                          {selectedTeam.name}
                        </h2>
                        <p className="text-sm font-semibold text-[#475569]">
                          {formatLongDate(date, lang)}
                        </p>
                      </div>

                      {selectedSummary?.todayRecordId && (
                        <button
                          type="button"
                          disabled={clearing}
                          onClick={() => void handleClearTodayEntry()}
                          className="relative z-10 inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-xs font-extrabold text-red-700 shadow-sm ring-1 ring-red-200 transition-all hover:bg-red-50 active:scale-95 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                          {clearing ? t.deletingBtn : t.deleteEntry}
                        </button>
                      )}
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

                    <div className="space-y-5 p-5 sm:p-6">
                      <DualAttendancePicker
                        fullDayCount={fullDayCount}
                        halfDayCount={halfDayCount}
                        absentCount={absentCount}
                        maxQuick={selectedTeam.totalStrength}
                        onChangeFullDay={(n) => {
                          setFullDayCount(n);
                          setAbsentCount(Math.max(0, selectedTeam.totalStrength - (n + halfDayCount)));
                          setSavedNotice(null);
                        }}
                        onChangeHalfDay={(n) => {
                          setHalfDayCount(n);
                          setAbsentCount(Math.max(0, selectedTeam.totalStrength - (fullDayCount + n)));
                          setSavedNotice(null);
                        }}
                        onChangeAbsent={(n) => {
                          setAbsentCount(n);
                          setSavedNotice(null);
                        }}
                      />

                      <button
                        type="submit"
                        disabled={submitting}
                        className={`wt-btn-sheen flex min-h-[66px] w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-lg font-extrabold text-white shadow-lg transition-all duration-150 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 active:scale-[0.97] disabled:opacity-50 ${
                          justUpdated
                            ? 'bg-emerald-500 shadow-emerald-500/35'
                            : 'bg-emerald-600 shadow-emerald-600/20 hover:bg-emerald-700'
                        }`}
                      >
                        {justUpdated ? (
                          <>
                            <Check className="wt-check-bounce h-7 w-7 shrink-0" strokeWidth={3} />
                            <span>{t.updatedExclaim}</span>
                          </>
                        ) : (
                          <>
                            <ClipboardCheck className="h-6 w-6 shrink-0" />
                            <span>
                              {submitting
                                ? t.savingBtn
                                : `${selectedSummary?.todayMarkedAt ? t.updateBtn : t.saveBtn} — ${formatLocalizedSplit(
                                    fullDayCount,
                                    halfDayCount,
                                    t
                                  )}`}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="wt-card p-8">
                    <EmptyState title={t.selectTeam} description={t.selectTeamPromptDesc} />
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
