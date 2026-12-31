import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Ambient3DBackdrop } from './Ambient3DBackdrop';
import { LanguageSwitcher } from './LanguageSwitcher';
import { TextSizeToggle } from './TextSizeToggle';
import { WorkTrackLogo } from './WorkTrackLogo';

export function HeadLayout({ children }: { children: ReactNode }) {
  const { user, authRequired, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleLogoutOrSwitch = async () => {
    if (!authRequired) {
      navigate('/switch');
      return;
    }
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#F2F3F7] px-3 py-3 pb-10 sm:px-6 sm:py-5">
      <Ambient3DBackdrop />
      <div className="relative z-10 mx-auto max-w-4xl space-y-3.5 sm:space-y-5">
        {/* Clean Mobile (2 neat rows) + Laptop (1 single row) Obsidian Header */}
        <header className="rounded-[22px] bg-[#141417] px-4 py-3 text-white shadow-rail sm:rounded-[24px] sm:px-5 sm:py-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <WorkTrackLogo variant="dark" />
              <span className="hidden items-center gap-1.5 rounded-full bg-[#DCD3FD] px-3.5 py-1 text-xs font-extrabold text-[#141417] sm:inline-flex">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{user?.fullName || t.teamHeadBadge}</span>
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block">
                <TextSizeToggle variant="dark" />
              </div>
              <button
                type="button"
                onClick={() => void handleLogoutOrSwitch()}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors sm:min-h-[42px] sm:px-4 sm:py-2 sm:text-sm ${
                  authRequired
                    ? 'border border-red-400/30 bg-red-500/15 text-red-100 hover:bg-red-500/30 hover:text-white'
                    : 'border border-white/15 bg-white/10 text-[#DCD3FD] hover:bg-white/20 hover:text-white'
                }`}
              >
                {authRequired ? (
                  <>
                    <LogOut className="h-4 w-4 shrink-0" />
                    <span>{t.logout}</span>
                  </>
                ) : (
                  <>
                    <ArrowLeftRight className="h-4 w-4 shrink-0" />
                    <span>{t.switchPortal}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Mobile-only clean sub-strip: Team Head Name + Text Size */}
          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:hidden">
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-[#DCD3FD] px-3 py-1 text-xs font-extrabold text-[#141417]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{user?.fullName || t.teamHeadBadge}</span>
            </span>
            <TextSizeToggle variant="dark" />
          </div>
        </header>

        {/* Centered 5-Language Switcher */}
        <div className="flex justify-center sm:justify-end">
          <LanguageSwitcher variant="bar" />
        </div>

        <main>{children}</main>
      </div>
    </div>
  );
}
