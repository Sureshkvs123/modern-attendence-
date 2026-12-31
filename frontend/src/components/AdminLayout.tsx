import { useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ClipboardCheck,
  ClipboardList,
  FileImage,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { localizeBuiltInName } from '../lib/i18n';
import { Ambient3DBackdrop } from './Ambient3DBackdrop';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MotionToggle } from './MotionToggle';
import { TextSizeToggle } from './TextSizeToggle';
import { WorkTrackLogo } from './WorkTrackLogo';

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  hideHeader?: boolean;
  children: ReactNode;
}

export function AdminLayout({
  title,
  subtitle,
  actions,
  hideHeader = false,
  children,
}: AdminLayoutProps) {
  const { user, authRequired, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/admin/dashboard', label: t.navOverview, icon: LayoutGrid },
    { to: '/admin/mark-attendance', label: t.navMarkAttendance, icon: ClipboardCheck },
    { to: '/admin/records', label: t.navDailyHistory, icon: ClipboardList },
    { to: '/admin/teams', label: t.navTeamsGroups, icon: Users },
    { to: '/admin/heads', label: t.navTeamHeads, icon: UserCheck },
    { to: '/admin/reports', label: t.navShareReport, icon: FileImage },
    { to: '/admin/settings', label: t.navSettings, icon: Settings },
  ];

  const handleLogoutOrSwitch = async () => {
    setMobileOpen(false);
    if (!authRequired) {
      navigate('/switch');
      return;
    }
    await signOut();
    navigate('/login', { replace: true });
  };

  const displayName = localizeBuiltInName(user?.fullName, t);
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'A';

  // Executive Deep Ocean Navy sidebar with subtle top-ocean / bottom-warm accent trim
  const sidebarBody = (
    <div className="relative flex h-full flex-col overflow-y-auto overscroll-contain rounded-[28px] border border-white/[0.08] bg-gradient-to-b from-[#0B192C] via-[#0D213B] to-[#081526] text-white shadow-rail">
      {/* Subtle 2px Brand Ocean -> Orange top accent bar */}
      <div
        aria-hidden="true"
        className="h-1 w-full shrink-0 rounded-t-[28px] bg-gradient-to-r from-[#0273A8] via-[#38BDF8] to-[#F58220]"
      />

      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <NavLink to="/admin/dashboard" onClick={() => setMobileOpen(false)}>
          <WorkTrackLogo variant="dark" />
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="shrink-0 space-y-1 px-3.5 py-3.5" aria-label="Admin navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group flex min-h-[44px] items-center gap-3 rounded-2xl px-3.5 py-2 text-[14.5px] font-bold transition-all duration-200 ${
                  isActive
                    ? 'wt-nav-active translate-x-1 bg-gradient-to-r from-[#0273A8] to-[#0284C7] text-white ring-1 ring-[#38BDF8]/40'
                    : 'text-slate-300 hover:translate-x-1 hover:bg-white/[0.08] hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-[#7DD3FC]/85 group-hover:text-[#FDBA74]'
                    }`}
                    strokeWidth={2.2}
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="ml-auto h-2 w-2 shrink-0 rounded-full bg-[#FDBA74] shadow-[0_0_8px_#F58220]"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Controls: Language + Text Size + 3D Motion + Account + Switch/Logout */}
      <div className="mt-auto shrink-0 space-y-2 border-t border-white/10 p-3.5">
        <LanguageSwitcher variant="dark" />
        <div className="flex flex-col gap-1.5">
          <TextSizeToggle variant="dark" />
          <MotionToggle variant="dark" />
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.06] px-3.5 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0273A8] to-[#F58220] text-sm font-extrabold text-white shadow-sm">
            {avatarInitial}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-bold text-white">{displayName}</p>
            <p className="truncate text-xs font-medium text-slate-300">{t.adminAccount}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleLogoutOrSwitch()}
          className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2 text-[14px] font-bold transition-colors ${
            authRequired
              ? 'border border-red-400/30 bg-red-500/15 text-red-200 hover:bg-red-500/25 hover:text-white'
              : 'border border-[#38BDF8]/25 bg-white/[0.08] text-[#BAE6FD] hover:bg-[#0273A8]/35 hover:text-white'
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
  );

  return (
    <div className="relative min-h-screen bg-[#F4F7FB]">
      <Ambient3DBackdrop />
      {/* Fixed Floating Executive Navy Sidebar (Desktop) */}
      <aside className="fixed bottom-4 left-4 top-4 z-40 hidden w-[264px] lg:block">
        {sidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#071426]/60 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-3 left-3 w-[284px] max-w-[88vw]">
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex min-h-screen flex-col lg:pl-[288px]">
        {/* Mobile Top Header — matching Executive Ocean Navy chrome */}
        <div className="sticky top-0 z-30 px-3 pt-3 lg:hidden">
          <div className="overflow-hidden rounded-[22px] border border-white/10 bg-gradient-to-r from-[#0B192C] via-[#0E2440] to-[#0B192C] text-white shadow-rail">
            <div className="h-[3px] w-full bg-gradient-to-r from-[#0273A8] via-[#38BDF8] to-[#F58220]" />
            <div className="flex items-center justify-between px-4 py-2.5">
              <NavLink to="/admin/dashboard" className="min-w-0">
                <WorkTrackLogo variant="dark" />
              </NavLink>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#0273A8] to-[#0284C7] px-4 py-1.5 text-xs font-extrabold text-white shadow-sm ring-1 ring-white/20 active:scale-95"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" strokeWidth={2.4} />
                <span>{t.menu}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Subpage Header */}
        {!hideHeader && (
          <header className="mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-4 px-4 pt-6 sm:px-6 lg:px-7">
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-[#0B192C] sm:text-[28px]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-[15px] font-medium text-[#475569]">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </header>
        )}

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 pb-10 pt-5 sm:px-6 lg:px-7">
          <div key={location.pathname} className="wt-page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
