import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Logo3DShowcase } from '../components/Logo3DShowcase';
import { TextSizeToggle } from '../components/TextSizeToggle';
import { WorkTrackLogo } from '../components/WorkTrackLogo';

export function LoginPage({ forceSwitch = false }: { forceSwitch?: boolean }) {
  const { user, authRequired, availableHeads, signIn, enterPortal, refreshConfig, authError } =
    useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'team_head' ? 'team_head' : 'admin';
  const initialHeadId = searchParams.get('headId') ?? '';

  const [role, setRole] = useState<'admin' | 'team_head'>(initialRole);
  const [selectedHeadId, setSelectedHeadId] = useState(initialHeadId);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void refreshConfig();
  }, [refreshConfig]);

  useEffect(() => {
    if (role === 'team_head' && availableHeads.length > 0) {
      const stillValid = availableHeads.some((h) => h.id === selectedHeadId);
      if (!stillValid) {
        setSelectedHeadId(availableHeads[0]!.id);
      }
    }
  }, [availableHeads, role, selectedHeadId]);

  if (user && !forceSwitch) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/dashboard' : '/head/dashboard'}
        replace
      />
    );
  }

  const handleDirectEnter = async (nextRole: 'admin' | 'team_head', userId?: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const profile = await enterPortal(nextRole, userId);
      navigate(profile.role === 'admin' ? '/admin/dashboard' : '/head/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open portal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (role === 'team_head' && availableHeads.length === 0) {
      setError(t.noHeadsPortalHint);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const profile = await signIn({
        username: username.trim(),
        password,
        role,
        userId: role === 'team_head' ? selectedHeadId || undefined : undefined,
      });
      navigate(profile.role === 'admin' ? '/admin/dashboard' : '/head/dashboard', {
        replace: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F3F7] p-4 sm:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-48px)] max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Obsidian Brand Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden rounded-[32px] bg-[#141417] p-10 text-white shadow-rail lg:col-span-6 lg:flex">
          <div className="flex items-center justify-between gap-3">
            <WorkTrackLogo variant="dark" />
            <TextSizeToggle variant="dark" />
          </div>

          <div className="relative z-10 max-w-md space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCD3FD] px-4 py-1.5 text-xs font-extrabold text-[#141417]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.portalAccessOnly}
            </span>
            <h1 className="text-[32px] font-extrabold leading-[1.18] tracking-[-0.02em]">
              {t.loginHeroHeadline}
            </h1>
            <p className="text-[15px] leading-relaxed text-zinc-200">{t.loginHeroDesc}</p>

            <div className="grid grid-cols-2 gap-3.5 pt-2">
              <div className="rounded-[20px] border border-white/10 bg-white/[0.08] p-4">
                <p className="text-sm font-extrabold text-[#DCD3FD]">{t.loginFeature1Title}</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-200">{t.loginFeature1Desc}</p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-white/[0.08] p-4">
                <p className="text-sm font-extrabold text-[#DCD3FD]">{t.loginFeature2Title}</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-200">{t.loginFeature2Desc}</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex justify-center py-2">
            <Logo3DShowcase size="lg" />
          </div>

          <p className="relative z-10 text-xs font-semibold text-zinc-400">{t.loginBrandFooter}</p>
        </div>

        {/* Right Panel: Instant 1-Tap Switcher (when AUTH_REQUIRED=false) OR Common Login (when deployed) */}
        <div className="flex flex-col items-center justify-center lg:col-span-6 lg:px-4">
          <div className="flex w-full max-w-xl flex-col items-center space-y-5">
            <div className="flex w-full max-w-md items-center justify-between lg:hidden">
              <WorkTrackLogo />
              <TextSizeToggle variant="light" />
            </div>

            <div className="flex w-full justify-center">
              <LanguageSwitcher variant="bar" />
            </div>

            <div className="w-full max-w-md">

            {!authRequired ? (
              <div className="wt-card space-y-5 rounded-[28px] p-7 sm:p-9">
                <div>
                  <span className="wt-pill-lavender">{t.noPasswordNeededBadge}</span>
                  <h2 className="mt-3 text-[26px] font-extrabold tracking-[-0.02em] text-[#141417]">
                    {t.choosePortalTitle}
                  </h2>
                  <p className="mt-1 text-[15px] font-medium text-[#3F3F49]">
                    {t.choosePortalDesc}
                  </p>
                </div>

                {(error || authError) && (
                  <div className="rounded-2xl border-2 border-red-300 bg-red-50 px-4 py-3 text-[14.5px] font-bold text-red-900">
                    {error || authError}
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleDirectEnter('admin')}
                  className="wt-btn-primary w-full justify-between px-6 py-4 text-base"
                >
                  <span className="inline-flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-[#DCD3FD]" />
                    {t.openAdminPortalBtn}
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </button>

                <div className="space-y-3 border-t border-black/10 pt-5">
                  <p className="text-sm font-extrabold text-[#141417]">
                    {t.teamHeadPortalsHeading} ({availableHeads.length})
                  </p>

                  {availableHeads.length === 0 ? (
                    <p className="rounded-2xl bg-[#F6F6FA] p-4 text-sm font-medium text-[#3F3F49]">
                      {t.noHeadsPortalHint}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {availableHeads.map((head) => (
                        <button
                          key={head.id}
                          type="button"
                          disabled={submitting}
                          onClick={() => void handleDirectEnter('team_head', head.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#CFCFD9] bg-white px-5 py-3.5 text-left transition-all hover:border-[#0273A8] hover:bg-[#F2F9FD]"
                        >
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 text-base font-extrabold text-[#141417]">
                              <UserCheck className="h-4 w-4 shrink-0 text-[#0273A8]" />
                              <span className="truncate">{head.fullName}</span>
                            </p>
                            <p className="mt-0.5 truncate text-xs font-semibold text-[#4A4A55]">
                              {head.teamNames.length > 0
                                ? head.teamNames.join(', ')
                                : t.noTeamAssignedLabel}
                            </p>
                          </div>
                          <ArrowRight className="h-5 w-5 shrink-0 text-[#141417]" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="wt-card space-y-5 rounded-[28px] p-7 sm:p-9">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4FA] px-3.5 py-1 text-xs font-extrabold text-[#025B87]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.portalAccessOnly}
                  </span>
                  <h2 className="mt-3 text-[26px] font-extrabold tracking-[-0.02em] text-[#141417]">
                    {t.signInTitle}
                  </h2>
                  <p className="mt-1 text-[14.5px] font-medium text-[#3F3F49]">{t.signInDesc}</p>
                </div>

                {/* Clean Role Selector: Admin vs Team Head */}
                <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#EEF2F7] p-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('admin');
                      setError(null);
                    }}
                    className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-extrabold transition-all ${
                      role === 'admin'
                        ? 'bg-[#141417] text-white shadow-sm'
                        : 'text-[#3F3F49] hover:text-[#141417]'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {t.adminRoleLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('team_head');
                      setError(null);
                    }}
                    className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-extrabold transition-all ${
                      role === 'team_head'
                        ? 'bg-[#0273A8] text-white shadow-sm'
                        : 'text-[#3F3F49] hover:text-[#141417]'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    {t.teamHeadBadge}
                  </button>
                </div>

                {(error || authError) && (
                  <div className="rounded-2xl border-2 border-red-300 bg-red-50 px-4 py-3 text-[14.5px] font-bold text-red-900">
                    {error || authError}
                  </div>
                )}

                <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
                  {role === 'team_head' && (
                    <div>
                      <span className="wt-label">{t.selectHeadToLogin}</span>
                      {availableHeads.length === 0 ? (
                        <p className="rounded-2xl bg-[#F6F6FA] p-3.5 text-xs font-semibold text-[#4A4A55]">
                          {t.noHeadsPortalHint}
                        </p>
                      ) : (
                        <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto rounded-2xl border border-[#DFDFE8] bg-[#FAFAFC] p-2.5">
                          {availableHeads.map((h) => {
                            const active = selectedHeadId === h.id;
                            return (
                              <button
                                key={h.id}
                                type="button"
                                onClick={() => setSelectedHeadId(h.id)}
                                className={`min-h-[40px] rounded-full px-4 py-1.5 text-sm font-extrabold transition-all ${
                                  active
                                    ? 'bg-[#0273A8] text-white shadow-sm'
                                    : 'bg-white text-[#141417] ring-1 ring-black/15 hover:bg-[#E8F4FA]'
                                }`}
                              >
                                {h.fullName}
                                {h.teamNames.length > 0 ? ` (${h.teamNames.join(', ')})` : ''}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor="portal-username" className="wt-label">
                      {t.usernameLabel}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-[#4A4A55]" />
                      <input
                        id="portal-username"
                        type="text"
                        required
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder={t.usernamePlaceholder}
                        className="wt-input pl-11"
                        disabled={submitting}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="portal-password" className="wt-label">
                      {t.passwordLabel}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-[#4A4A55]" />
                      <input
                        id="portal-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.passwordPlaceholder}
                        className="wt-input pl-11 pr-20"
                        disabled={submitting}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-2.5 top-2 inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#F2F3F7] px-2.5 text-xs font-bold text-[#141417] hover:bg-[#E4E4EE]"
                        aria-label={showPassword ? t.hideBtn : t.showBtn}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        {showPassword ? t.hideBtn : t.showBtn}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || (role === 'team_head' && availableHeads.length === 0)}
                    className="wt-btn-primary mt-2 w-full py-3.5 text-base"
                  >
                    {submitting ? t.signingInBtn : t.signInBtn}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </form>
              </div>
            )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
