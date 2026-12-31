import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Edit2,
  ExternalLink,
  MessageCircle,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { apiFetch } from '../../lib/api';
import { buildTeamHeadPortalWhatsAppUrl, copyToClipboard } from '../../lib/format';
import type { Team, TeamHeadItem } from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { EmptyState, ErrorBanner, LoadingState } from '../../components/StatusStates';

export function TeamHeadsPage() {
  const { lang, t } = useLanguage();
  const [heads, setHeads] = useState<TeamHeadItem[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getHeadPortalUrl = (headId: string) =>
    `${window.location.origin}/head/portal/${headId}`;

  const handleCopyLink = async (headId: string) => {
    const ok = await copyToClipboard(getHeadPortalUrl(headId));
    if (ok) {
      setCopiedId(headId);
      setTimeout(() => setCopiedId((prev) => (prev === headId ? null : prev)), 2200);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [headsRes, teamsRes] = await Promise.all([
        apiFetch<{ heads: TeamHeadItem[] }>('/admin/heads'),
        apiFetch<{ teams: Team[] }>('/admin/teams'),
      ]);
      setHeads(headsRes.heads);
      setTeams(teamsRes.teams);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load team heads.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setSelectedTeamIds([]);
  };

  const toggleTeamSelection = (teamId: string) => {
    setSelectedTeamIds((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedTeamIds.length === 0) {
      setError(t.assignOneTeamError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await apiFetch(`/admin/heads/${editingId}`, {
          method: 'PATCH',
          body: {
            fullName: fullName.trim(),
            teamIds: selectedTeamIds,
          },
        });
      } else {
        await apiFetch('/admin/heads', {
          method: 'POST',
          body: {
            fullName: fullName.trim(),
            teamIds: selectedTeamIds,
          },
        });
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save team head.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (head: TeamHeadItem) => {
    setEditingId(head.id);
    setFullName(head.fullName);
    setSelectedTeamIds(head.teams.map((tm) => tm.teamId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearAllHeads = async () => {
    if (!window.confirm(t.storageResetHeadsConfirm)) return;
    setClearingAll(true);
    setError(null);
    try {
      await apiFetch('/admin/storage/reset', {
        method: 'POST',
        body: { mode: 'heads_only' },
      });
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear team heads.');
    } finally {
      setClearingAll(false);
    }
  };

  const handleRemove = async (head: TeamHeadItem) => {
    const confirmed = window.confirm(`${t.deleteBtn} "${head.fullName}"?`);
    if (!confirmed) return;

    setError(null);
    try {
      await apiFetch(`/admin/heads/${head.id}`, { method: 'DELETE' });
      if (editingId === head.id) resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete team head.');
    }
  };

  return (
    <AdminLayout title={t.navTeamHeads} subtitle={t.headsPageSubtitle}>
      <div className="space-y-5">
        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        {loading ? (
          <LoadingState label={t.loadingData} />
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
            {/* Create / Edit Form */}
            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className="wt-card space-y-4 p-6 xl:col-span-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E6F4FC] text-[#0273A8] ring-1 ring-[#C5E3F6]">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  {editingId ? t.editHeadTitle : t.addHeadTitle}
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EEF4FA] text-[#475569]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="head-name" className="wt-label">
                  {t.headNameLabel}
                </label>
                <input
                  id="head-name"
                  name="team_head_display_name"
                  type="text"
                  autoComplete="off"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.headNamePlaceholder}
                  className="wt-input"
                />
              </div>

              <div>
                <span className="wt-label">{t.assignTeamsLabel}</span>
                {teams.length === 0 ? (
                  <p className="text-xs font-medium text-[#64748B]">{t.createTeamsFirstHint}</p>
                ) : (
                  <div className="flex max-h-52 flex-wrap gap-2 overflow-y-auto rounded-2xl border border-[#DCE7F3] bg-[#F8FBFE] p-3">
                    {teams.map((tm) => {
                      const checked = selectedTeamIds.includes(tm.id);
                      return (
                        <button
                          key={tm.id}
                          type="button"
                          onClick={() => toggleTeamSelection(tm.id)}
                          className={`min-h-[42px] rounded-full px-4 py-2 text-sm font-bold transition-all ${
                            checked
                              ? 'bg-[#0273A8] text-white shadow-sm ring-2 ring-[#7DD3FC]'
                              : 'bg-white text-[#1E324A] ring-1 ring-[#CBD7E6] hover:bg-[#EAF5FC]'
                          }`}
                        >
                          {tm.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving || teams.length === 0}
                className="wt-btn-primary w-full"
              >
                <Plus className="h-4 w-4" />
                {saving ? t.savingBtn : editingId ? t.saveChangesBtn : t.createHeadBtn}
              </button>

              <p className="flex items-start gap-2 rounded-2xl border border-[#CDE3F2] bg-[#F2F8FD] p-3.5 text-xs font-semibold text-[#1E3A5F]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0273A8]" />
                {t.headIsolationNote}
              </p>
            </form>

            {/* Team Heads List */}
            <div className="wt-card overflow-hidden xl:col-span-3">
              <div className="flex items-center justify-between border-b border-[#E2EAF4] px-6 py-4">
                <div>
                  <h2 className="text-[16px] font-extrabold text-[#0B192C]">
                    {t.registeredHeadsTitle}
                  </h2>
                  <p className="text-xs font-semibold text-[#52657A]">
                    {t.registeredHeadsSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {heads.length > 0 && (
                    <button
                      type="button"
                      disabled={clearingAll}
                      onClick={() => void handleClearAllHeads()}
                      className="wt-btn-danger-soft min-h-[36px] px-3.5 py-1 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {clearingAll ? t.storageResettingBtn : t.storageResetHeadsBtn}
                    </button>
                  )}
                  <span className="wt-pill-dark tabular-nums">{heads.length}</span>
                </div>
              </div>

              {heads.length === 0 ? (
                <div className="p-6">
                  <EmptyState title={t.noHeadsYetTitle} description={t.noHeadsYetDesc} />
                </div>
              ) : (
                <div className="divide-y divide-black/[0.06]">
                  {heads.map((head) => {
                    const headUrl = getHeadPortalUrl(head.id);
                    const waUrl = buildTeamHeadPortalWhatsAppUrl({
                      headName: head.fullName,
                      teamNames:
                        head.teams.length > 0
                          ? head.teams.map((tm) => tm.teamName)
                          : [t.teamSingular],
                      url: headUrl,
                      lang,
                    });
                    const isCopied = copiedId === head.id;

                    return (
                      <div
                        key={head.id}
                        className="space-y-3.5 px-6 py-5 transition-colors hover:bg-[#F8FBFE]"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E6F4FC] to-[#FFF2E3] text-base font-extrabold text-[#025B87] ring-1 ring-[#C5E3F6]">
                              {head.fullName.charAt(0).toUpperCase()}
                            </div>
                            <div className="space-y-1.5">
                              <div>
                                <p className="text-base font-extrabold text-[#0B192C]">
                                  {head.fullName}
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {head.teams.length === 0 ? (
                                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
                                    {t.unassignedBadge}
                                  </span>
                                ) : (
                                  head.teams.map((tm) => (
                                    <span key={tm.id} className="wt-pill-lavender">
                                      {tm.teamName}
                                    </span>
                                  ))
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEdit(head)}
                              className="wt-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              {t.editBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleRemove(head)}
                              className="wt-btn-danger-soft min-h-[38px]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {t.deleteBtn}
                            </button>
                          </div>
                        </div>

                        {/* Personal 1-Tap Portal Sharing Bar */}
                        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#DCEAF6] bg-[#F3F8FD] p-3">
                          <a
                            href={headUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wt-btn-primary min-h-[40px] px-4 py-2 text-xs"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {t.openHeadScreenBtn}
                          </a>

                          <button
                            type="button"
                            onClick={() => void handleCopyLink(head.id)}
                            className="wt-btn-secondary min-h-[40px] px-4 py-2 text-xs"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-700" />
                                {t.linkCopiedBtn}
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                {t.copyPersonalLinkBtn}
                              </>
                            )}
                          </button>

                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="wt-btn-whatsapp min-h-[40px] px-4 py-2 text-xs"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            {t.sendOnWhatsappBtn}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
