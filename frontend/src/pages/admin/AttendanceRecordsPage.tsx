import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Database, Edit2, RefreshCw, Trash2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useLiveUpdates } from '../../hooks/useLiveUpdates';
import { apiFetch } from '../../lib/api';
import { formatDisplayDate, formatTimestamp, getLocalTodayIso } from '../../lib/format';
import type {
  AttendanceRecordRow,
  AttendanceRecordsResponse,
  Department,
  Team,
} from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/StatusStates';

export function AttendanceRecordsPage() {
  const { lang, t } = useLanguage();
  const [viewMode, setViewMode] = useState<'single' | 'range' | 'history'>('history');
  const [specificDate, setSpecificDate] = useState(getLocalTodayIso());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [teamId, setTeamId] = useState('');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [data, setData] = useState<AttendanceRecordsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      apiFetch<{ departments: Department[] }>('/admin/departments'),
      apiFetch<{ teams: Team[] }>('/admin/teams'),
    ])
      .then(([d, t]) => {
        setDepartments(d.departments);
        setTeams(t.teams);
      })
      .catch(() => {});
  }, []);

  const loadRecords = useCallback(async () => {
    setError(null);
    try {
      const params = new URLSearchParams();
      if (viewMode === 'single' && specificDate) {
        params.set('date', specificDate);
      } else if (viewMode === 'range') {
        if (fromDate) params.set('fromDate', fromDate);
        if (toDate) params.set('toDate', toDate);
      }
      if (departmentId) params.set('departmentId', departmentId);
      if (teamId) params.set('teamId', teamId);

      const res = await apiFetch<AttendanceRecordsResponse>(`/admin/records?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load daily history.');
    } finally {
      setLoading(false);
    }
  }, [viewMode, specificDate, fromDate, toDate, departmentId, teamId]);

  useEffect(() => {
    setLoading(true);
    void loadRecords();
  }, [loadRecords]);

  useLiveUpdates(() => {
    void loadRecords();
  });

  const handleDeleteEntry = async (row: AttendanceRecordRow) => {
    if (!window.confirm(`${t.deleteBtn} "${row.teamName}" (${formatDisplayDate(row.sessionDate, lang)})?`)) {
      return;
    }
    const key = `${row.teamId}::${row.sessionDate}`;
    setSavingKey(key);
    setError(null);
    try {
      await apiFetch(`/admin/records/${row.id}`, { method: 'DELETE' });
      await loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove entry.');
    } finally {
      setSavingKey(null);
    }
  };

  const visibleTeams = departmentId
    ? teams.filter((t) => t.departmentId === departmentId)
    : teams;

  return (
    <AdminLayout
      title={t.historyTitle}
      subtitle={t.historySubtitle}
      actions={
        <Link
          to="/admin/settings"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-900 transition-colors hover:bg-emerald-100"
        >
          <Database className="h-4 w-4 text-emerald-700" />
          <span>{t.storagePermanentPill}</span>
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="wt-card space-y-4 p-5">
          <div className="inline-flex flex-wrap gap-1 rounded-full bg-[#EEF4FA] p-1 ring-1 ring-[#DCE7F3]">
            {(
              [
                { id: 'history', label: t.allDates },
                { id: 'single', label: t.singleDate },
                { id: 'range', label: t.dateRange },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-bold transition-all duration-150 ${
                  viewMode === mode.id
                    ? 'bg-[#0B192C] text-white shadow-sm'
                    : 'text-[#475569] hover:text-[#0B192C]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {viewMode === 'single' && (
              <div>
                <label htmlFor="rec-date" className="wt-label">
                  {t.dateCol}
                </label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-[#0273A8]" />
                  <input
                    id="rec-date"
                    type="date"
                    value={specificDate}
                    onChange={(e) => setSpecificDate(e.target.value)}
                    className="wt-input pl-11"
                  />
                </div>
              </div>
            )}

            {viewMode === 'range' && (
              <>
                <div>
                  <label htmlFor="rec-from" className="wt-label">
                    {t.fromLabel}
                  </label>
                  <input
                    id="rec-from"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="wt-input"
                  />
                </div>
                <div>
                  <label htmlFor="rec-to" className="wt-label">
                    {t.toLabel}
                  </label>
                  <input
                    id="rec-to"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="wt-input"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="rec-dept" className="wt-label">
                {t.groupLabel}
              </label>
              <select
                id="rec-dept"
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setTeamId('');
                }}
                className="wt-input"
              >
                <option value="">{t.allGroups}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rec-team" className="wt-label">
                {t.teamCol}
              </label>
              <select
                id="rec-team"
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="wt-input"
              >
                <option value="">{t.allTeams}</option>
                {visibleTeams.map((tm) => (
                  <option key={tm.id} value={tm.id}>
                    {tm.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button type="button" onClick={() => void loadRecords()} className="wt-btn-secondary w-full">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                {t.refreshBtn}
              </button>
            </div>
          </div>
        </div>

        {error && <ErrorBanner message={error} onRetry={() => void loadRecords()} />}

        <div className="wt-card overflow-hidden">
          {loading && !data ? (
            <div className="p-6">
              <LoadingState label={t.loadingData} />
            </div>
          ) : data && data.records.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title={t.noAttendanceSavedYet}
                description={t.noAttendanceSavedDesc}
              />
            </div>
          ) : data ? (
            <>
              {/* Clean Mobile Card List (phones only — laptop keeps the full table below) */}
              <div className="divide-y divide-[#EEF3F8] md:hidden">
                {data.records.map((row) => {
                  const rowKey = `${row.teamId}::${row.sessionDate}`;
                  const isSaving = savingKey === rowKey;
                  return (
                    <div key={rowKey} className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-base font-extrabold text-[#0B192C]">{row.teamName}</p>
                          <p className="text-xs font-semibold text-[#52657A]">{row.departmentName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-extrabold text-[#0B192C]">
                            {formatDisplayDate(row.sessionDate, lang)}
                          </p>
                          <p className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                            {formatTimestamp(row.markedAt, data.timezone ?? 'Asia/Kolkata', lang)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 text-center tabular-nums">
                        <div className="rounded-xl bg-[#E6F4FC] px-2 py-1.5">
                          <p className="text-[10px] font-bold text-[#025B87]">{t.fullShort}</p>
                          <p className="text-sm font-extrabold text-[#025B87]">{row.fullDayCount}</p>
                        </div>
                        <div className="rounded-xl bg-[#FFF3E6] px-2 py-1.5">
                          <p className="text-[10px] font-bold text-[#C2590A]">{t.halfShort}</p>
                          <p className="text-sm font-extrabold text-[#C2590A]">{row.halfDayCount}</p>
                        </div>
                        <div className="rounded-xl bg-emerald-50 px-2 py-1.5">
                          <p className="text-[10px] font-bold text-emerald-800">{t.presentLabel}</p>
                          <p className="text-sm font-extrabold text-emerald-900">{row.workersPresent}</p>
                        </div>
                        <div className="rounded-xl bg-rose-50 px-2 py-1.5">
                          <p className="text-[10px] font-bold text-rose-700">{t.absentLabel}</p>
                          <p className="text-sm font-extrabold text-rose-800">{row.absentCount}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/admin/mark-attendance?teamId=${encodeURIComponent(
                            row.teamId
                          )}&date=${encodeURIComponent(row.sessionDate)}`}
                          className="wt-btn-secondary min-h-[40px] flex-1 py-1.5 text-xs"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          {t.editBtn}
                        </Link>
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => void handleDeleteEntry(row)}
                          className="wt-btn-danger-soft min-h-[40px] px-3.5"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t.deleteBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Full Laptop / Desktop Table (unchanged) */}
              <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[15px]">
                <thead className="border-b-2 border-[#DCE7F3] bg-[#F7FAFE] text-xs font-extrabold uppercase tracking-[0.04em] text-[#1E324A]">
                  <tr>
                    <th className="px-5 py-4">{t.dateTimeCol}</th>
                    <th className="px-4 py-4">{t.teamCol}</th>
                    <th className="px-4 py-4 text-center">{t.fullDay}</th>
                    <th className="px-4 py-4 text-center">{t.halfDay}</th>
                    <th className="px-4 py-4 text-center">{t.presentLabel}</th>
                    <th className="px-4 py-4 text-center">{t.absentLabel}</th>
                    <th className="px-5 py-4 text-right">{t.actionsCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF3F8]">
                  {data.records.map((row) => {
                    const rowKey = `${row.teamId}::${row.sessionDate}`;
                    const isSaving = savingKey === rowKey;

                    return (
                      <tr key={rowKey} className="transition-colors hover:bg-[#F8FBFE]">
                        <td className="whitespace-nowrap px-5 py-4">
                          <p className="text-sm font-bold text-[#0B192C]">
                            {formatDisplayDate(row.sessionDate, lang)}
                          </p>
                          <p className="text-xs font-semibold text-[#52657A] tabular-nums">
                            {formatTimestamp(row.markedAt, data.timezone ?? 'Asia/Kolkata', lang)}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-extrabold text-[#0B192C]">{row.teamName}</p>
                          <p className="text-xs font-semibold text-[#52657A]">{row.departmentName}</p>
                        </td>
                        <td className="px-4 py-4 text-center tabular-nums">
                          <span
                            className={`inline-flex min-w-[44px] justify-center rounded-full px-3 py-1 text-sm font-extrabold ${
                              row.fullDayCount > 0
                                ? 'bg-[#0273A8] text-white'
                                : 'bg-[#EEF4FA] text-[#64748B]'
                            }`}
                          >
                            {row.fullDayCount}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center tabular-nums">
                          <span
                            className={`inline-flex min-w-[44px] justify-center rounded-full px-3 py-1 text-sm font-extrabold ${
                              row.halfDayCount > 0
                                ? 'bg-[#FFF3E8] text-[#C2590A]'
                                : 'bg-[#EEF4FA] text-[#64748B]'
                            }`}
                          >
                            {row.halfDayCount}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center tabular-nums">
                          <span className="inline-flex min-w-[48px] justify-center rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-extrabold text-emerald-900">
                            {row.workersPresent}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center tabular-nums">
                          <span
                            className={`inline-flex min-w-[48px] justify-center rounded-full px-3.5 py-1 text-sm font-extrabold ${
                              row.absentCount > 0
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-[#EEF4FA] text-[#64748B]'
                            }`}
                          >
                            {row.absentCount}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/admin/mark-attendance?teamId=${encodeURIComponent(
                                row.teamId
                              )}&date=${encodeURIComponent(row.sessionDate)}`}
                              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#CBD7E6] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0B192C] transition-all hover:border-[#0273A8]/50 hover:bg-[#EAF5FC]"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              {t.editBtn}
                            </Link>
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() => void handleDeleteEntry(row)}
                              className="wt-btn-danger-soft"
                              title={t.deleteBtn}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {t.deleteBtn}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </AdminLayout>
  );
}
