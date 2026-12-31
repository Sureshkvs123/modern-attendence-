import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileSpreadsheet,
  HardDrive,
  KeyRound,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { apiDownloadBlob, apiFetch } from '../../lib/api';
import { formatDisplayDate, formatTimestamp, getLocalTodayIso } from '../../lib/format';
import type { AppSettings, StorageOverview } from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { ErrorBanner, LoadingState } from '../../components/StatusStates';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function SettingsPage() {
  const { refreshConfig } = useAuth();
  const { lang, t } = useLanguage();
  const [settings, setSettings] = useState<AppSettings>({
    site_name: 'WorkTrack',
    default_day_value: 1.0,
    timezone: 'Asia/Kolkata',
  });
  const [storage, setStorage] = useState<StorageOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [downloadingExcel, setDownloadingExcel] = useState(false);
  const [resettingMode, setResettingMode] = useState<'all' | 'heads_only' | 'keep_backup' | null>(
    null
  );
  const [restoringKey, setRestoringKey] = useState<string | null>(null);
  const [portalUsername, setPortalUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingCredentials, setSavingCredentials] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [settingsRes, storageRes] = await Promise.all([
        apiFetch<{ settings: AppSettings; portalUsername?: string }>('/admin/settings'),
        apiFetch<StorageOverview>('/admin/storage'),
      ]);
      setSettings(settingsRes.settings);
      if (settingsRes.portalUsername) {
        setPortalUsername(settingsRes.portalUsername);
      }
      setStorage(storageRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedBanner(null);
    setError(null);
    try {
      const res = await apiFetch<{ settings: AppSettings }>('/admin/settings', {
        method: 'PATCH',
        body: settings,
      });
      setSettings(res.settings);
      setSavedBanner(t.settingsSavedMsg);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateDiskBackup = async () => {
    setBackingUp(true);
    setError(null);
    setSavedBanner(null);
    try {
      const res = await apiFetch<{ storage: StorageOverview }>('/admin/storage/backup', {
        method: 'POST',
      });
      setStorage(res.storage);
      setSavedBanner(t.storageBackupCreatedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save backup.');
    } finally {
      setBackingUp(false);
    }
  };

  const handleDownloadExcelBackup = async () => {
    setDownloadingExcel(true);
    setError(null);
    setSavedBanner(null);
    try {
      const { blob, fileName } = await apiDownloadBlob('/admin/storage/export-excel');
      const todayIso = getLocalTodayIso();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || `WorkTrack-Backup-${todayIso}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setSavedBanner(t.storageBackupDownloadedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to download Excel backup file.');
    } finally {
      setDownloadingExcel(false);
    }
  };

  const handleRestoreFromDisk = async (fileName: string) => {
    if (!window.confirm(t.storageRestoreConfirm)) return;
    setRestoringKey(fileName);
    setError(null);
    setSavedBanner(null);
    try {
      const res = await apiFetch<{ storage: StorageOverview }>('/admin/storage/restore', {
        method: 'POST',
        body: { fileName },
      });
      setStorage(res.storage);
      setSavedBanner(t.storageRestoredMsg);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to restore backup.');
    } finally {
      setRestoringKey(null);
    }
  };

  const handleUploadBackupFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!window.confirm(t.storageRestoreConfirm)) return;

    setRestoringKey('upload');
    setError(null);
    setSavedBanner(null);
    try {
      const isExcel = file.name.toLowerCase().endsWith('.xlsx');
      let body: Record<string, unknown>;
      if (isExcel) {
        body = { excelBase64: arrayBufferToBase64(await file.arrayBuffer()) };
      } else {
        try {
          body = { backup: JSON.parse(await file.text()) as Record<string, unknown> };
        } catch {
          throw new Error(
            'Please upload a valid WorkTrack Excel (.xlsx) or JSON backup file.'
          );
        }
      }

      const res = await apiFetch<{ storage: StorageOverview }>('/admin/storage/restore', {
        method: 'POST',
        body,
      });
      setStorage(res.storage);
      setSavedBanner(t.storageRestoredMsg);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid WorkTrack backup file.');
    } finally {
      setRestoringKey(null);
    }
  };

  const handleResetWorkspace = async (mode: 'all' | 'heads_only' | 'keep_backup') => {
    const confirmText =
      mode === 'heads_only'
        ? t.storageResetHeadsConfirm
        : mode === 'keep_backup'
          ? t.storageResetKeepBackupConfirm
          : t.storageResetConfirm;
    if (!window.confirm(confirmText)) return;

    setResettingMode(mode);
    setError(null);
    setSavedBanner(null);
    try {
      const res = await apiFetch<{ storage: StorageOverview }>('/admin/storage/reset', {
        method: 'POST',
        body: { mode },
      });
      setStorage(res.storage);
      await refreshConfig();
      setSavedBanner(
        mode === 'heads_only'
          ? t.storageResetHeadsDoneMsg
          : mode === 'keep_backup'
            ? t.storageResetKeepBackupDoneMsg
            : t.storageResetDoneMsg
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to clear workspace data.');
    } finally {
      setResettingMode(null);
    }
  };

  const handleSaveCredentials = async (e: FormEvent) => {
    e.preventDefault();
    if (portalUsername.trim().length < 2) return;
    if (newPassword.trim().length > 0 && newPassword.trim().length < 4) return;
    setSavingCredentials(true);
    setError(null);
    setSavedBanner(null);
    try {
      const res = await apiFetch<{ username: string }>('/admin/credentials', {
        method: 'PATCH',
        body: {
          username: portalUsername.trim(),
          ...(newPassword.trim() ? { newPassword: newPassword.trim() } : {}),
        },
      });
      setPortalUsername(res.username);
      setNewPassword('');
      setSavedBanner(t.credentialsSavedMsg);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save login details.');
    } finally {
      setSavingCredentials(false);
    }
  };

  return (
    <AdminLayout title={t.navSettings} subtitle={t.settingsSubtitle}>
      <div className="space-y-5">
        {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

        {savedBanner && (
          <div className="wt-slide-down flex items-center gap-2.5 rounded-[20px] border-2 border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-extrabold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{savedBanner}</span>
          </div>
        )}

        {loading && !storage ? (
          <LoadingState label={t.loadingData} />
        ) : (
          <div className="space-y-5">
            {/* Permanent Data Storage & Excel Backup Card */}
            {storage && (
              <section className="wt-card space-y-5 p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2EAF4] pb-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0273A8] to-[#0B192C] text-white shadow-sm">
                      <Database className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-extrabold text-[#0B192C]">{t.storageTitle}</h2>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                          <span className="h-2 w-2 rounded-full bg-emerald-600" />
                          {t.storageActiveBadge}
                        </span>
                      </div>
                      <p className="mt-1 max-w-3xl text-[13.5px] font-medium leading-relaxed text-[#475569]">
                        {t.storageSubtitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Permanent Storage Stats */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#CDE3F2] bg-[#F5FAFE] p-4">
                    <p className="text-xs font-bold text-[#025B87]">{t.storageDaysSaved}</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0B192C] tabular-nums">
                      {storage.counts.daysRecorded}
                    </p>
                    {storage.dateRange.firstDate && storage.dateRange.lastDate && (
                      <p className="mt-1 truncate text-[11px] font-semibold text-[#52657A]">
                        {formatDisplayDate(storage.dateRange.firstDate, lang)} –{' '}
                        {formatDisplayDate(storage.dateRange.lastDate, lang)}
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFAFC] p-4">
                    <p className="text-xs font-bold text-[#475569]">{t.storageEntriesSaved}</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0B192C] tabular-nums">
                      {storage.counts.attendanceEntries}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#FAFAFC] p-4">
                    <p className="text-xs font-bold text-[#475569]">{t.storageTeamsGroups}</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0B192C] tabular-nums">
                      {storage.counts.teams}{' '}
                      <span className="text-sm font-bold text-[#64748B]">
                        / {storage.counts.departments}
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#FCD9B6] bg-[#FFF9F2] p-4">
                    <p className="text-xs font-bold text-[#C2590A]">{t.storageDiskSize}</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0B192C] tabular-nums">
                      {formatBytes(storage.databaseSizeBytes)}
                    </p>
                  </div>
                </div>

                {/* Disk Path Pill */}
                <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#F4F6FA] px-4 py-3 text-xs font-semibold text-[#334155]">
                  <HardDrive className="h-4 w-4 shrink-0 text-[#0273A8]" />
                  <span className="font-bold text-[#0F172A]">{t.storageLocationLabel}:</span>
                  <code className="break-all rounded-lg bg-white px-2.5 py-1 font-mono text-[11.5px] text-[#025B87] ring-1 ring-slate-200">
                    {storage.databasePath}
                  </code>
                </div>

                {/* 1-Click Backup / Download Excel (.xlsx) / Restore Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={backingUp || downloadingExcel || Boolean(resettingMode) || Boolean(restoringKey)}
                    onClick={() => void handleDownloadExcelBackup()}
                    className="wt-btn-whatsapp"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    {downloadingExcel ? t.loadingData : t.storageDownloadBackupBtn}
                  </button>

                  <button
                    type="button"
                    disabled={backingUp || downloadingExcel || Boolean(resettingMode) || Boolean(restoringKey)}
                    onClick={() => void handleCreateDiskBackup()}
                    className="wt-btn-primary"
                  >
                    <Save className="h-4 w-4" />
                    {backingUp ? t.storageSavingBackupBtn : t.storageSaveBackupBtn}
                  </button>

                  <button
                    type="button"
                    disabled={backingUp || downloadingExcel || Boolean(resettingMode) || Boolean(restoringKey)}
                    onClick={() => fileInputRef.current?.click()}
                    className="wt-btn-secondary"
                  >
                    <Upload className="h-4 w-4 text-[#F58220]" />
                    {restoringKey === 'upload' ? t.storageRestoringBtn : t.storageRestoreFileBtn}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/json"
                    onChange={(e) => void handleUploadBackupFile(e)}
                    className="hidden"
                  />
                </div>

                {/* Clear & Flexible Reset Options */}
                <div className="space-y-2.5 rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-rose-900">
                    {t.storageResetSectionTitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={backingUp || downloadingExcel || Boolean(resettingMode) || Boolean(restoringKey)}
                      onClick={() => void handleResetWorkspace('heads_only')}
                      className="wt-btn-secondary min-h-[42px] px-4 py-2 text-xs"
                    >
                      <RotateCcw className="h-4 w-4 text-[#0273A8]" />
                      {resettingMode === 'heads_only'
                        ? t.storageResettingBtn
                        : t.storageResetHeadsBtn}
                    </button>

                    <button
                      type="button"
                      disabled={backingUp || downloadingExcel || Boolean(resettingMode) || Boolean(restoringKey)}
                      onClick={() => void handleResetWorkspace('keep_backup')}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-extrabold text-amber-950 transition-colors hover:bg-amber-100 disabled:opacity-50"
                    >
                      <Save className="h-4 w-4 text-amber-700" />
                      {resettingMode === 'keep_backup'
                        ? t.storageResettingBtn
                        : t.storageResetKeepBackupBtn}
                    </button>

                    <button
                      type="button"
                      disabled={backingUp || downloadingExcel || Boolean(resettingMode) || Boolean(restoringKey)}
                      onClick={() => void handleResetWorkspace('all')}
                      className="wt-btn-danger-soft min-h-[42px] px-4 py-2 text-xs"
                    >
                      <Trash2 className="h-4 w-4" />
                      {resettingMode === 'all' ? t.storageResettingBtn : t.storageResetBtn}
                    </button>
                  </div>
                </div>

                {/* Automatic Daily Backups Saved on Disk */}
                <div className="rounded-2xl border border-[#DCE7F3] bg-[#F7FAFE] p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#0B192C]">
                      {t.storageRecentBackupsTitle}
                    </h3>
                    <span className="wt-pill-dark tabular-nums">{storage.backups.length}</span>
                  </div>

                  {storage.backups.length === 0 ? (
                    <p className="text-xs font-medium text-[#64748B]">{t.storageNoBackupsYet}</p>
                  ) : (
                    <div className="max-h-56 divide-y divide-[#EEF3F8] overflow-y-auto rounded-xl border border-[#DCE7F3] bg-white">
                      {storage.backups.slice(0, 12).map((b) => {
                        const badgeText =
                          b.kind === 'daily'
                            ? t.storageAutoDailyBadge
                            : b.kind === 'pre-restore'
                              ? t.storageSafetyBadge
                              : t.storageManualBadge;
                        const badgeClass =
                          b.kind === 'daily'
                            ? 'bg-[#E6F4FC] text-[#025B87]'
                            : b.kind === 'pre-restore'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-900';

                        return (
                          <div
                            key={b.fileName}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${badgeClass}`}
                                >
                                  {badgeText}
                                </span>
                                <code className="truncate font-mono text-xs font-bold text-[#0B192C]">
                                  {b.fileName}
                                </code>
                              </div>
                              <p className="mt-0.5 text-[11.5px] font-medium text-[#64748B]">
                                {formatTimestamp(b.createdAt, settings.timezone, lang)} ·{' '}
                                {formatBytes(b.sizeBytes)}
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={Boolean(restoringKey)}
                              onClick={() => void handleRestoreFromDisk(b.fileName)}
                              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[#CBD7E6] bg-white px-3.5 py-1 text-xs font-extrabold text-[#0B192C] transition-all hover:border-[#0273A8]/50 hover:bg-[#EAF5FC] disabled:opacity-50"
                            >
                              <RotateCcw className="h-3.5 w-3.5 text-[#0273A8]" />
                              {restoringKey === b.fileName
                                ? t.storageRestoringBtn
                                : t.storageRestoreBtn}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Common Username & Password Card (Admin & Team Head Login) */}
            <form onSubmit={handleSaveCredentials} autoComplete="off" className="wt-card space-y-5 p-6">
              <div className="flex items-center gap-3 border-b border-[#E2EAF4] pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E8F4FA] text-[#025B87] ring-1 ring-[#C5E3F6]">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#0B192C]">
                    {t.loginCredentialsTitle}
                  </h2>
                  <p className="text-xs font-medium text-[#52657A]">{t.loginCredentialsDesc}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="settings-portal-username" className="wt-label">
                    {t.usernameLabel}
                  </label>
                  <input
                    id="settings-portal-username"
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={portalUsername}
                    onChange={(e) => setPortalUsername(e.target.value)}
                    placeholder={t.usernamePlaceholder}
                    className="wt-input"
                  />
                </div>

                <div>
                  <label htmlFor="settings-portal-password" className="wt-label">
                    {t.newPasswordOptionalLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="settings-portal-password"
                      type={showNewPassword ? 'text' : 'password'}
                      minLength={4}
                      maxLength={64}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={t.newPasswordPlaceholder}
                      className="wt-input pr-20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      className="absolute right-2.5 top-2 inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#EEF4FA] px-2.5 text-xs font-bold text-[#0B192C] hover:bg-[#DCEAF6]"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      {showNewPassword ? t.hideBtn : t.showBtn}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={
                    savingCredentials ||
                    portalUsername.trim().length < 2 ||
                    (newPassword.trim().length > 0 && newPassword.trim().length < 4)
                  }
                  className="wt-btn-primary"
                >
                  <KeyRound className="h-4 w-4" />
                  {savingCredentials ? t.updatingBtn : t.saveCredentialsBtn}
                </button>
              </div>
            </form>

            {/* Site Defaults Form */}
            <form onSubmit={handleSaveSettings} className="wt-card space-y-5 p-6">
              <div className="flex items-center gap-3 border-b border-[#E2EAF4] pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0B192C] text-[#FDBA74]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#0B192C]">{t.siteDefaultsTitle}</h2>
                  <p className="text-xs font-medium text-[#52657A]">{t.siteDefaultsDesc}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="site-name" className="wt-label">
                    {t.siteNameLabel}
                  </label>
                  <input
                    id="site-name"
                    type="text"
                    required
                    value={settings.site_name}
                    onChange={(e) => setSettings((s) => ({ ...s, site_name: e.target.value }))}
                    className="wt-input"
                  />
                </div>

                <div>
                  <label htmlFor="site-tz" className="wt-label">
                    {t.serverTimezoneLabel}
                  </label>
                  <input
                    id="site-tz"
                    type="text"
                    required
                    value={settings.timezone}
                    onChange={(e) => setSettings((s) => ({ ...s, timezone: e.target.value }))}
                    placeholder="Asia/Kolkata"
                    className="wt-input"
                  />
                </div>
              </div>

              <div className="rounded-[20px] border border-[#DCE7F3] bg-[#F7FAFE] p-4 sm:max-w-md">
                <label htmlFor="default-day-value" className="wt-label">
                  {t.defaultDayTypeLabel}
                </label>
                <select
                  id="default-day-value"
                  value={String(settings.default_day_value)}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      default_day_value: e.target.value === '0.5' ? 0.5 : 1.0,
                    }))
                  }
                  className="wt-input bg-white"
                >
                  <option value="1">{t.fullDayDefaultOption}</option>
                  <option value="0.5">{t.halfDay}</option>
                </select>
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="wt-btn-primary">
                  <Save className="h-4 w-4" />
                  {saving ? t.savingSettingsBtn : t.saveSettingsBtn}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
