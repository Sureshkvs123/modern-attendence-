import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileImage,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAutoDailyRollover } from '../../hooks/useAutoDailyRollover';
import { useLiveUpdates } from '../../hooks/useLiveUpdates';
import { apiFetch } from '../../lib/api';
import {
  formatLongDate,
  formatMonthYearLocalized,
  formatTimestamp,
  getLocalTodayIso,
} from '../../lib/format';
import {
  formatLocalizedMemberCount,
  formatLocalizedSplit,
  localizeBuiltInName,
} from '../../lib/i18n';
import type { DashboardResponse } from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { AnimatedCounter } from '../../components/AnimatedCounter';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { Logo3DShowcase } from '../../components/Logo3DShowcase';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/StatusStates';
import {
  CelebrationCheck,
  HeroMotionBackdrop,
  LiveWaveBars,
  SpotlightCard,
} from '../../components/UniqueMotion';

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return getLocalTodayIso();
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function getWeekDays(
  selectedIso: string,
  dayNames: [string, string, string, string, string, string, string]
) {
  const [y, m, d] = selectedIso.split('-').map(Number);
  const base = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  const jsDay = base.getUTCDay();
  const diffToMon = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(
    Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + diffToMon)
  );

  return dayNames.map((label, idx) => {
    const dt = new Date(
      Date.UTC(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate() + idx)
    );
    const iso = dt.toISOString().slice(0, 10);
    return {
      iso,
      label,
      dayNum: dt.getUTCDate(),
      isSelected: iso === selectedIso,
    };
  });
}

export function AdminDashboardPage() {
  const { lang, t } = useLanguage();
  const [date, setDate] = useState(getLocalTodayIso());
  const [departmentId, setDepartmentId] = useState('');
  const [search, setSearch] = useState('');
  const [liveNotice, setLiveNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingRecordId, setDeletingRecordId] = useState<string | null>(null);
  const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null);

  const handleDeleteAttendanceRecord = async (recordId: string, teamNameLabel: string) => {
    if (!window.confirm(`${t.deleteBtn} "${teamNameLabel}"?`)) return;
    setDeletingRecordId(recordId);
    setError(null);
    try {
      await apiFetch(`/admin/records/${recordId}`, { method: 'DELETE' });
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete attendance entry.');
    } finally {
      setDeletingRecordId(null);
    }
  };

  const handleDeleteTeam = async (teamIdToDelete: string, teamNameToDelete: string) => {
    if (!window.confirm(`${t.deleteBtn} "${teamNameToDelete}"?`)) return;
    setDeletingTeamId(teamIdToDelete);
    setError(null);
    try {
      await apiFetch(`/admin/teams/${teamIdToDelete}`, { method: 'DELETE' });
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete team.');
    } finally {
      setDeletingTeamId(null);
    }
  };

  const loadDashboard = useCallback(async () => {
    setError(null);
    try {
      const params = new URLSearchParams();
      if (date) params.set('date', date);
      if (departmentId) params.set('departmentId', departmentId);
      if (search.trim()) params.set('search', search.trim());
      const res = await apiFetch<DashboardResponse>(`/admin/dashboard?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load overview.');
    } finally {
      setLoading(false);
    }
  }, [date, departmentId, search]);

  useEffect(() => {
    setLoading(true);
    const handle = setTimeout(() => {
      void loadDashboard();
    }, 100);
    return () => clearTimeout(handle);
  }, [loadDashboard]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Automatically roll over to the fresh new day at midnight / next morning
  useAutoDailyRollover((newToday, prevToday) => {
    setDate((current) => (current === prevToday ? newToday : current));
  });

  // Real-time auto-update whenever any Team Head or Admin updates attendance
  useLiveUpdates((evt) => {
    void loadDashboard();
    if (evt.type === 'attendance_updated' && evt.teamName && evt.workersPresent !== undefined) {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      const splitText =
        evt.fullDayCount !== undefined || evt.halfDayCount !== undefined
          ? formatLocalizedSplit(evt.fullDayCount ?? 0, evt.halfDayCount ?? 0, t)
          : formatLocalizedMemberCount(evt.workersPresent, t);
      setLiveNotice(
        `${evt.teamName}: ${splitText} (${
          evt.markedByName ? localizeBuiltInName(evt.markedByName, t) : t.teamHeadBadge
        })`
      );
      noticeTimerRef.current = setTimeout(() => setLiveNotice(null), 6000);
    }
  });

  const weekDays = useMemo(() => getWeekDays(date, t.weekdaysShort), [date, t.weekdaysShort]);

  return (
    <AdminLayout title={t.navOverview} hideHeader>
      <div className="space-y-6">
        {liveNotice && (
          <div className="wt-slide-down flex items-center gap-3 rounded-[22px] border-2 border-emerald-400 bg-emerald-600 px-5 py-3.5 text-base font-extrabold text-white shadow-elevated">
            <CelebrationCheck sizeClass="h-6 w-6" />
            <span>{liveNotice}</span>
          </div>
        )}

        {error && <ErrorBanner message={error} onRetry={() => void loadDashboard()} />}

        {loading && !data ? (
          <LoadingState label={t.loadingData} />
        ) : data ? (
          <>
            {/* Prominent 5-Language Switcher right at the top of the Overall View */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <LanguageSwitcher variant="bar" />
            </div>

            {/* Clean Hero Banner with Ocean-Sky & Warm Apricot Architectural Gradient & True 3D Logo Showcase */}
            <section className="wt-hero-card rounded-[24px] border border-[#CBE3F4] p-5 shadow-card sm:rounded-[28px] sm:p-8">
              <HeroMotionBackdrop />
              <div className="relative z-10 flex flex-col items-center justify-between gap-4 md:flex-row md:gap-6">
                <div className="w-full max-w-2xl space-y-2.5 sm:space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#025B87] shadow-sm ring-1 ring-[#CBE3F4] sm:px-4 sm:text-sm">
                      <CalendarDays className="h-4 w-4 text-[#0273A8]" />
                      <span>
                        {data.siteName} · {formatLongDate(data.date, lang)}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-extrabold text-white shadow-sm sm:px-3.5 sm:py-1.5 sm:text-xs">
                      <LiveWaveBars colorClass="bg-emerald-300" />
                      {t.liveSyncReady}
                    </span>
                  </div>

                  <h1 className="text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-[#0B192C] sm:text-[34px]">
                    {t.overviewTitle}
                  </h1>

                  <p className="text-[14.5px] font-semibold leading-relaxed text-[#334155] sm:text-[15.5px]">
                    {data.kpis.activeTeams === 0 ? (
                      t.overviewEmptySubtitle
                    ) : (
                      <>
                        <span className="inline-flex items-center rounded-lg bg-white/90 px-2.5 py-0.5 font-extrabold text-[#025B87] ring-1 ring-[#CBE3F4] tabular-nums">
                          <AnimatedCounter value={data.kpis.todayWorkersPresent} />{' '}
                          {data.kpis.todayWorkersPresent === 1 ? t.memberSingular : t.memberPlural}
                        </span>{' '}
                        {t.markedPresentSoFar}
                      </>
                    )}
                  </p>

                  <div className="grid grid-cols-1 gap-2.5 pt-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 sm:pt-2">
                    {data.kpis.activeTeams === 0 ? (
                      <Link to="/admin/teams" className="wt-btn-primary w-full sm:w-auto">
                        <Plus className="h-5 w-5 text-[#FDBA74]" />
                        {t.addFirstTeam}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Link to="/admin/mark-attendance" className="wt-btn-primary w-full sm:w-auto">
                        <ClipboardCheck className="h-5 w-5 text-[#7DD3FC]" />
                        {t.markAttendanceBtn}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}

                    <div className="grid grid-cols-2 gap-2.5 sm:contents">
                      <Link to="/admin/heads" className="wt-btn-secondary px-3 text-sm sm:px-5 sm:text-[15px]">
                        <UserCheck className="h-4 w-4 shrink-0 text-[#0273A8] sm:h-5 sm:w-5" />
                        <span className="truncate">{t.teamHeadsBtn}</span>
                      </Link>

                      <Link to="/admin/reports" className="wt-btn-secondary px-3 text-sm sm:px-5 sm:text-[15px]">
                        <FileImage className="h-4 w-4 shrink-0 text-[#F58220] sm:h-5 sm:w-5" />
                        <span className="truncate">{t.shareReportBtn}</span>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Interactive True 3D House-Handshake Emblem Stage — compact on phones, full on laptop */}
                <div className="-my-3 shrink-0 scale-[0.82] md:my-0 md:scale-100">
                  <Logo3DShowcase />
                </div>
              </div>
            </section>

            {/* Quick 3-Step Guide when no teams exist yet */}
            {data.kpis.activeTeams === 0 && (
              <section aria-label="Quick setup guide" className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  {
                    step: t.step1,
                    badgeClass: 'bg-[#0B192C] text-[#7DD3FC]',
                    title: t.step1Title,
                    desc: t.step1Desc,
                    cta: t.step1Cta,
                    to: '/admin/teams',
                  },
                  {
                    step: t.step2,
                    badgeClass: 'bg-[#E6F4FC] text-[#025B87] ring-1 ring-[#C5E3F6]',
                    title: t.step2Title,
                    desc: t.step2Desc,
                    cta: t.step2Cta,
                    to: '/admin/heads',
                  },
                  {
                    step: t.step3,
                    badgeClass: 'bg-[#FFF3E6] text-[#C2590A] ring-1 ring-[#FCD9B6]',
                    title: t.step3Title,
                    desc: t.step3Desc,
                    cta: t.step3Cta,
                    to: '/admin/mark-attendance',
                  },
                ].map((card, idx) => (
                  <Link
                    key={card.to}
                    to={card.to}
                    style={{ animationDelay: `${idx * 70}ms` }}
                    className="wt-stagger-item wt-card-interactive flex flex-col justify-between gap-4 p-6"
                  >
                    <div className="space-y-2.5">
                      <span
                        className={`inline-flex rounded-full px-3.5 py-1 text-xs font-extrabold ${card.badgeClass}`}
                      >
                        {card.step}
                      </span>
                      <h2 className="text-lg font-extrabold text-[#0B192C]">{card.title}</h2>
                      <p className="text-[14.5px] font-medium leading-relaxed text-[#475569]">
                        {card.desc}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0273A8]">
                      {card.cta} <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                ))}
              </section>
            )}

            {/* Main Clean Two-Column Workspace */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="space-y-6 xl:col-span-8">
                {/* Team List Cards */}
                <section className="wt-card p-6">
                  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="text-xl font-extrabold text-[#0B192C]">
                        {t.teamsHeading} ({data.teamSummaries.length})
                      </h2>
                      <p className="text-sm font-medium text-[#52657A]">{t.clickAnyTeamHint}</p>
                    </div>
                    <Link to="/admin/teams" className="wt-btn-lavender px-4 py-2 text-sm">
                      <Plus className="h-4 w-4" />
                      {t.addTeamBtn}
                    </Link>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-[#52657A]" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={t.searchTeamPlaceholder}
                        aria-label={t.searchTeamPlaceholder}
                        className="wt-input pl-11"
                      />
                    </div>
                    <select
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      aria-label={t.allGroups}
                      className="wt-input"
                    >
                      <option value="">{t.allGroups}</option>
                      {data.departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {data.teamSummaries.length === 0 ? (
                    <EmptyState title={t.noTeamsFound} description={t.noTeamsDesc} />
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {data.teamSummaries.map((team, idx) => {
                        const isMarked = Boolean(team.todayMarkedAt);
                        const isDeletingTeam = deletingTeamId === team.teamId;

                        return (
                          <SpotlightCard
                            key={team.teamId}
                            style={{ animationDelay: `${Math.min(idx * 55, 330)}ms` }}
                            className="wt-stagger-item wt-card-interactive border-2 border-[#DCE7F3] bg-[#F8FBFE] p-5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <span className="wt-pill-lavender">{team.departmentName}</span>
                                <h3 className="mt-2 text-lg font-extrabold text-[#0B192C]">
                                  {team.teamName}
                                </h3>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
                                  isMarked
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-[#E8F0F8] text-[#475569]'
                                }`}
                              >
                                {isMarked ? t.markedBadge : t.notMarkedBadge}
                              </span>
                            </div>

                            <div className="rounded-2xl bg-white p-4">
                              {isMarked ? (
                                <div className="space-y-2.5">
                                  <div className="grid grid-cols-2 gap-2.5">
                                    <div className="rounded-xl bg-emerald-50 px-3 py-2.5 ring-1 ring-emerald-200/80">
                                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
                                        {t.presentLabel}
                                      </p>
                                      <p className="mt-0.5 text-2xl font-extrabold text-emerald-950 tabular-nums">
                                        <AnimatedCounter value={team.presentToday} />
                                      </p>
                                    </div>
                                    <div className="rounded-xl bg-rose-50 px-3 py-2.5 ring-1 ring-rose-200/80">
                                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-rose-700">
                                        {t.absentLabel}
                                      </p>
                                      <p className="mt-0.5 text-2xl font-extrabold text-rose-950 tabular-nums">
                                        <AnimatedCounter value={team.todayAbsentCount} />
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {team.todayFullDayCount > 0 && (
                                        <span className="rounded-full bg-[#0273A8] px-2.5 py-0.5 text-[11px] font-extrabold text-white tabular-nums">
                                          {team.todayFullDayCount} {t.fullShort}
                                        </span>
                                      )}
                                      {team.todayHalfDayCount > 0 && (
                                        <span className="rounded-full bg-[#FFF3E8] px-2.5 py-0.5 text-[11px] font-extrabold text-[#C2590A] tabular-nums">
                                          {team.todayHalfDayCount} {t.halfShort}
                                        </span>
                                      )}
                                    </div>
                                    {team.todayMarkedAt && (
                                      <span className="text-[11.5px] font-bold text-[#4A4A55] tabular-nums">
                                        {formatTimestamp(team.todayMarkedAt, data.timezone, lang)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <p className="py-2 text-sm font-semibold text-[#64748B]">
                                  {t.waitingForUpdate}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <Link
                                to={`/admin/mark-attendance?teamId=${encodeURIComponent(
                                  team.teamId
                                )}&date=${encodeURIComponent(date)}`}
                                className="wt-btn-secondary flex-1 py-2 text-sm"
                              >
                                <ClipboardCheck className="h-4 w-4 text-[#0273A8]" />
                                {isMarked ? t.editBtn : t.markAttendanceBtn}
                              </Link>
                              <button
                                type="button"
                                disabled={isDeletingTeam}
                                onClick={() => void handleDeleteTeam(team.teamId, team.teamName)}
                                className="wt-btn-danger-soft min-h-[46px] px-3.5"
                                title={`${t.deleteBtn} ${team.teamName}`}
                                aria-label={`${t.deleteBtn} ${team.teamName}`}
                              >
                                <Trash2 className="h-4 w-4" />
                                <span>{isDeletingTeam ? '...' : t.deleteBtn}</span>
                              </button>
                            </div>
                          </SpotlightCard>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>

              {/* Right Column: Date Picker & Recent Updates */}
              <div className="space-y-6 xl:col-span-4">
                <section className="wt-card space-y-4 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-extrabold text-[#0B192C]">
                      {formatMonthYearLocalized(date, lang)}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setDate(data.serverToday)}
                      className="rounded-full bg-[#E8F4FA] px-3.5 py-1.5 text-xs font-extrabold text-[#025B87] ring-1 ring-[#C5E3F6] transition-all hover:bg-[#D2EBF8] active:scale-95"
                    >
                      {t.todayBtn}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDate((prev) => shiftIsoDate(prev, -1))}
                      className="wt-btn-secondary px-3 py-2 text-sm"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      {t.prevDay}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDate((prev) => shiftIsoDate(prev, 1))}
                      className="wt-btn-secondary px-3 py-2 text-sm"
                    >
                      {t.nextDay}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center">
                    {weekDays.map((wd) => (
                      <button
                        key={wd.isSelected ? `${wd.iso}-selected` : wd.iso}
                        type="button"
                        onClick={() => setDate(wd.iso)}
                        className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl py-1.5 transition-all duration-150 active:scale-95 sm:min-h-[58px] sm:rounded-2xl sm:py-2 ${
                          wd.isSelected
                            ? 'wt-pop-spring bg-gradient-to-b from-[#0B192C] to-[#025B87] text-white shadow-md'
                            : 'bg-[#F4F7FB] text-[#0B192C] hover:-translate-y-0.5 hover:bg-[#E8F4FA]'
                        }`}
                      >
                        <span
                          className={`text-[10.5px] font-bold sm:text-xs ${
                            wd.isSelected ? 'text-[#FDBA74]' : 'text-[#52657A]'
                          }`}
                        >
                          {wd.label}
                        </span>
                        <span className="mt-0.5 text-sm font-extrabold tabular-nums sm:mt-1 sm:text-base">
                          {wd.dayNum}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2.5 border-t border-[#E2EAF4] pt-3">
                    <label htmlFor="dash-pick-date" className="wt-label mb-0">
                      {t.jumpToDate}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="dash-pick-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value || data.serverToday)}
                        className="wt-input flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => void loadDashboard()}
                        className="wt-btn-secondary shrink-0 px-4"
                        aria-label={t.refreshBtn}
                      >
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                  </div>
                </section>

                {/* Live Updates Feed */}
                <section className="wt-card space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-[#0B192C]">{t.recentUpdates}</h2>
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                      <LiveWaveBars colorClass="bg-emerald-600" />
                      {t.liveBadge}
                    </span>
                  </div>

                  {data.recentActivity.length === 0 ? (
                    <EmptyState title={t.noUpdatesYet} description={t.noUpdatesDesc} />
                  ) : (
                    <div className="space-y-2.5">
                      {data.recentActivity.slice(0, 8).map((item, idx) => (
                        <div
                          key={item.id}
                          style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}
                          className={`wt-stagger-item rounded-[18px] p-3.5 transition-all duration-150 hover:-translate-y-0.5 ${
                            idx === 0
                              ? 'border-2 border-[#B6DEF2] bg-[#F2F9FD]'
                              : 'border border-[#E2EAF4] bg-[#F8FBFE]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[15px] font-extrabold text-[#0B192C]">
                              {item.teamName}
                            </p>
                            <div className="flex items-center gap-1.5">
                              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-900 tabular-nums">
                                {t.presentLabel}: {item.workersPresent}
                              </span>
                              <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-800 tabular-nums">
                                {t.absentLabel}: {item.absentCount}
                              </span>
                              <button
                                type="button"
                                disabled={deletingRecordId === item.id}
                                onClick={() => void handleDeleteAttendanceRecord(item.id, item.teamName)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-red-700 transition-all hover:bg-red-100 active:scale-90 disabled:opacity-50"
                                title={t.deleteBtn}
                                aria-label={`${t.deleteBtn} ${item.teamName}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="mt-1 text-xs font-bold text-[#0273A8]">
                            {formatLocalizedSplit(item.fullDayCount, item.halfDayCount, t)}
                          </p>
                          <p className="mt-0.5 text-[12.5px] font-semibold text-[#4A4A55] tabular-nums">
                            {formatTimestamp(item.markedAt, data.timezone, lang)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </AdminLayout>
  );
}
