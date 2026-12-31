import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Building2, Edit2, Plus, Trash2, Users, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { apiFetch } from '../../lib/api';
import type { Department, Team } from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/StatusStates';

export function TeamsDepartmentsPage() {
  const { t } = useLanguage();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deptName, setDeptName] = useState('');
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [savingDept, setSavingDept] = useState(false);

  const [teamName, setTeamName] = useState('');
  const [teamDeptId, setTeamDeptId] = useState('');
  const [teamStrength, setTeamStrength] = useState('10');
  const [teamActive, setTeamActive] = useState(true);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [savingTeam, setSavingTeam] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [deptRes, teamRes] = await Promise.all([
        apiFetch<{ departments: Department[] }>('/admin/departments'),
        apiFetch<{ teams: Team[] }>('/admin/teams'),
      ]);
      setDepartments(deptRes.departments);
      setTeams(teamRes.teams);
      setTeamDeptId((prev) => {
        if (prev && deptRes.departments.some((d) => d.id === prev)) {
          return prev;
        }
        return deptRes.departments[0]?.id ?? '';
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load teams and groups.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveDepartment = async (e: FormEvent) => {
    e.preventDefault();
    if (!deptName.trim()) return;
    setSavingDept(true);
    setError(null);
    try {
      if (editingDeptId) {
        await apiFetch(`/admin/departments/${editingDeptId}`, {
          method: 'PATCH',
          body: { name: deptName.trim() },
        });
      } else {
        await apiFetch('/admin/departments', {
          method: 'POST',
          body: { name: deptName.trim() },
        });
      }
      setDeptName('');
      setEditingDeptId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save group.');
    } finally {
      setSavingDept(false);
    }
  };

  const handleDeleteDepartment = async (dept: Department) => {
    const count = dept.teamCount ?? 0;
    const msg =
      count > 0
        ? `${t.deleteBtn} "${dept.name}" (${count} ${t.teamPlural})?`
        : `${t.deleteBtn} "${dept.name}"?`;
    if (!window.confirm(msg)) return;
    setError(null);
    try {
      await apiFetch(`/admin/departments/${dept.id}`, { method: 'DELETE' });
      if (editingDeptId === dept.id) {
        setEditingDeptId(null);
        setDeptName('');
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete group.');
    }
  };

  const handleSaveTeam = async (e: FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || !teamDeptId) return;
    setSavingTeam(true);
    setError(null);
    try {
      const payload = {
        name: teamName.trim(),
        departmentId: teamDeptId,
        totalStrength: Number(teamStrength),
        isActive: teamActive,
      };
      if (editingTeamId) {
        await apiFetch(`/admin/teams/${editingTeamId}`, {
          method: 'PATCH',
          body: payload,
        });
      } else {
        await apiFetch('/admin/teams', {
          method: 'POST',
          body: payload,
        });
      }
      setTeamName('');
      setTeamStrength('10');
      setTeamActive(true);
      setEditingTeamId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save team.');
    } finally {
      setSavingTeam(false);
    }
  };

  const handleToggleTeamActive = async (team: Team) => {
    setError(null);
    try {
      await apiFetch(`/admin/teams/${team.id}`, {
        method: 'PATCH',
        body: { isActive: !team.isActive },
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update team status.');
    }
  };

  const handleDeleteTeam = async (team: Team) => {
    if (!window.confirm(`${t.deleteBtn} "${team.name}"?`)) return;
    setError(null);
    try {
      await apiFetch(`/admin/teams/${team.id}`, { method: 'DELETE' });
      if (editingTeamId === team.id) {
        setEditingTeamId(null);
        setTeamName('');
        setTeamStrength('10');
        setTeamActive(true);
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete team.');
    }
  };

  return (
    <AdminLayout title={t.navTeamsGroups} subtitle={t.teamsPageSubtitle}>
      <div className="space-y-5">
        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        {loading ? (
          <LoadingState label={t.loadingData} />
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Groups Column */}
            <div className="space-y-5">
              <form onSubmit={handleSaveDepartment} className="wt-card space-y-3.5 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#0273A8] ring-1 ring-[#C5E3F6]">
                      <Building2 className="h-4 w-4" />
                    </span>
                    {editingDeptId ? t.editGroupTitle : t.addGroupTitle}
                  </div>
                  {editingDeptId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDeptId(null);
                        setDeptName('');
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EEF4FA] text-[#475569]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  required
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder={t.groupPlaceholder}
                  className="wt-input"
                />

                <button type="submit" disabled={savingDept} className="wt-btn-primary w-full text-xs">
                  <Plus className="h-4 w-4" />
                  {savingDept
                    ? t.savingBtn
                    : editingDeptId
                      ? t.updateGroupBtn
                      : t.createGroupBtn}
                </button>
              </form>

              <div className="wt-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#E2EAF4] px-5 py-3.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B]">
                    {t.groupsHeading}
                  </span>
                  <span className="wt-pill-lavender tabular-nums">{departments.length}</span>
                </div>
                {departments.length === 0 ? (
                  <div className="p-4">
                    <EmptyState title={t.noGroupsYet} description={t.noGroupsDesc} />
                  </div>
                ) : (
                  <ul className="divide-y divide-[#EEF3F8]">
                    {departments.map((d) => (
                      <li
                        key={d.id}
                        className="flex items-center justify-between gap-2 px-5 py-3.5 transition-colors hover:bg-[#F8FBFE]"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0B192C]">{d.name}</p>
                          <p className="text-xs font-medium text-[#64748B]">
                            {d.teamCount ?? 0}{' '}
                            {(d.teamCount ?? 0) === 1 ? t.teamSingular : t.teamPlural}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDeptId(d.id);
                              setDeptName(d.name);
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBD7E6] bg-white px-3.5 py-1 text-xs font-bold text-[#0B192C] hover:border-[#0273A8]/50 hover:bg-[#EAF5FC]"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            {t.editBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteDepartment(d)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {t.deleteBtn}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Teams Column */}
            <div className="space-y-5 xl:col-span-2">
              <form onSubmit={handleSaveTeam} className="wt-card space-y-4 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B192C] text-[#38BDF8]">
                      <Users className="h-4 w-4" />
                    </span>
                    {editingTeamId ? t.editTeamTitle : t.addTeamTitle}
                  </div>
                  {editingTeamId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTeamId(null);
                        setTeamName('');
                        setTeamStrength('10');
                        setTeamActive(true);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EEF4FA] text-[#475569]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="team-dept" className="wt-label">
                      {t.groupLabel}
                    </label>
                    <select
                      id="team-dept"
                      required
                      value={teamDeptId}
                      onChange={(e) => setTeamDeptId(e.target.value)}
                      className="wt-input"
                    >
                      <option value="">{t.selectGroupPlaceholder}</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="team-name" className="wt-label">
                      {t.teamNameLabel}
                    </label>
                    <input
                      id="team-name"
                      type="text"
                      required
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder={t.teamNamePlaceholder}
                      className="wt-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="team-strength" className="wt-label">
                      {t.teamSizeLabel}
                    </label>
                    <input
                      id="team-strength"
                      type="number"
                      min={1}
                      max={1000}
                      required
                      value={teamStrength}
                      onChange={(e) => setTeamStrength(e.target.value)}
                      className="wt-input tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#475569]">
                    <input
                      type="checkbox"
                      checked={teamActive}
                      onChange={(e) => setTeamActive(e.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD7E6] accent-[#0273A8]"
                    />
                    {t.teamActiveCheckbox}
                  </label>
                  <button
                    type="submit"
                    disabled={savingTeam || departments.length === 0}
                    className="wt-btn-primary text-xs"
                  >
                    <Plus className="h-4 w-4" />
                    {savingTeam
                      ? t.savingBtn
                      : editingTeamId
                        ? t.updateTeamBtn
                        : t.createTeamBtn}
                  </button>
                </div>
              </form>

              <div className="wt-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#E2EAF4] px-6 py-3.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B]">
                    {t.teamsHeading}
                  </span>
                  <span className="wt-pill-dark tabular-nums">{teams.length}</span>
                </div>

                {teams.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      title={t.noTeamsConfiguredTitle}
                      description={t.noTeamsConfiguredDesc}
                    />
                  </div>
                ) : (
                  <>
                    {/* Clean Mobile Team Cards (phones only — laptop keeps the exact table below) */}
                    <div className="divide-y divide-[#EEF3F8] md:hidden">
                      {teams.map((tm) => (
                        <div key={tm.id} className="space-y-3 p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-base font-extrabold text-[#0B192C]">{tm.name}</p>
                              <p className="text-xs font-semibold text-[#64748B]">
                                {tm.departmentName} · {t.sizeCol}: {tm.totalStrength}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleToggleTeamActive(tm)}
                              className={`inline-flex shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                                tm.isActive
                                  ? 'bg-[#E6F4FC] text-[#025B87] ring-1 ring-[#C5E3F6]'
                                  : 'bg-[#EEF4FA] text-[#64748B]'
                              }`}
                            >
                              {tm.isActive ? t.activeBadge : t.inactiveBadge}
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTeamId(tm.id);
                                setTeamName(tm.name);
                                setTeamDeptId(tm.departmentId);
                                setTeamStrength(String(tm.totalStrength));
                                setTeamActive(tm.isActive);
                              }}
                              className="wt-btn-secondary min-h-[40px] flex-1 py-1.5 text-xs"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              {t.editBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteTeam(tm)}
                              className="wt-btn-danger-soft min-h-[40px] px-3.5"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {t.deleteBtn}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Full Laptop / Desktop Table (unchanged) */}
                    <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#E2EAF4] bg-[#F7FAFE] text-[11px] font-bold uppercase tracking-[0.06em] text-[#52657A]">
                        <tr>
                          <th className="px-6 py-3">{t.teamNameLabel}</th>
                          <th className="px-4 py-3">{t.groupLabel}</th>
                          <th className="px-4 py-3 text-right">{t.sizeCol}</th>
                          <th className="px-4 py-3 text-right">{t.headsCol}</th>
                          <th className="px-4 py-3">{t.statusCol}</th>
                          <th className="px-6 py-3 text-right">{t.actionsCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF3F8]">
                        {teams.map((tm) => (
                          <tr key={tm.id} className="transition-colors hover:bg-[#F8FBFE]">
                            <td className="px-6 py-3.5 font-bold text-[#0B192C]">{tm.name}</td>
                            <td className="px-4 py-3.5 text-xs font-medium text-[#52657A]">
                              {tm.departmentName}
                            </td>
                            <td className="px-4 py-3.5 text-right font-extrabold text-[#0B192C] tabular-nums">
                              {tm.totalStrength}
                            </td>
                            <td className="px-4 py-3.5 text-right text-xs font-semibold text-[#52657A] tabular-nums">
                              {tm.headCount ?? 0}
                            </td>
                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() => void handleToggleTeamActive(tm)}
                                className={`inline-flex rounded-full px-3 py-0.5 text-[11px] font-bold transition-colors ${
                                  tm.isActive
                                    ? 'bg-[#E6F4FC] text-[#025B87] ring-1 ring-[#C5E3F6] hover:bg-[#D2EBF8]'
                                    : 'bg-[#EEF4FA] text-[#64748B] hover:bg-[#E2EAF4]'
                                }`}
                              >
                                {tm.isActive ? t.activeBadge : t.inactiveBadge}
                              </button>
                            </td>
                            <td className="px-6 py-3.5">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingTeamId(tm.id);
                                    setTeamName(tm.name);
                                    setTeamDeptId(tm.departmentId);
                                    setTeamStrength(String(tm.totalStrength));
                                    setTeamActive(tm.isActive);
                                  }}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBD7E6] bg-white px-3.5 py-1 text-xs font-bold text-[#0B192C] hover:border-[#0273A8]/50 hover:bg-[#EAF5FC]"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                  {t.editBtn}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteTeam(tm)}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {t.deleteBtn}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
