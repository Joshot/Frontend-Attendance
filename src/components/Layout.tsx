import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Camera,
  CheckSquare,
  Clock,
  LayoutGrid,
  LogOut,
  MoreHorizontal,
  Settings,
  ShieldCheck,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePendingSummary } from '../hooks/usePendingSummary';
import { Avatar } from './ui/Avatar';
import { CountBadge } from './ui/CountBadge';
import { Sheet } from './ui/Sheet';
import { Wordmark } from './ui/Wordmark';

export const Layout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { data: pendingSummary } = usePendingSummary();
  const [moreOpen, setMoreOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN_HRD';
  const pendingTotal = pendingSummary?.total ?? 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const employeeNav = [
    { to: '/absen', label: 'Absen', icon: Camera },
    { to: '/riwayat', label: 'Riwayat', icon: Clock },
    { to: '/profil', label: 'Profil', icon: UserIcon },
  ];

  const adminDesktopNav = [
    { to: '/admin', label: 'Ringkasan', icon: LayoutGrid, end: true },
    {
      to: '/admin/persetujuan',
      label: 'Persetujuan',
      icon: CheckSquare,
      badge: pendingTotal,
    },
    { to: '/admin/absensi', label: 'Absensi', icon: ShieldCheck },
    { to: '/admin/karyawan', label: 'Karyawan', icon: Users },
    { to: '/admin/kalender', label: 'Kalender', icon: CalendarDays },
    { to: '/admin/pengaturan', label: 'Pengaturan', icon: Settings },
  ];

  const adminMobileNav = [
    { to: '/admin', label: 'Ringkasan', icon: LayoutGrid, end: true },
    {
      to: '/admin/persetujuan',
      label: 'Persetujuan',
      icon: CheckSquare,
      badge: pendingTotal,
    },
    { to: '/admin/absensi', label: 'Absensi', icon: ShieldCheck },
    { to: '/admin/karyawan', label: 'Karyawan', icon: Users },
  ];

  // ================= EMPLOYEE SHELL =================
  if (!isAdmin) {
    return (
      <div className="min-h-[100dvh] bg-background text-ink">
        {/* Desktop Fixed Sidebar (248px) */}
        {isDesktop && (
          <aside className="fixed inset-y-0 left-0 w-[248px] bg-surface border-r border-hairline p-5 flex flex-col justify-between z-30">
            <div>
              <div className="px-3.5 py-2 mb-6">
                <Wordmark variant="on-light" size="md" />
              </div>
              <nav className="space-y-1" aria-label="Navigasi Karyawan">
                {employeeNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-3 h-[44px] px-3.5 rounded-[12px] text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${
                          isActive
                            ? 'bg-brand-soft text-brand font-semibold'
                            : 'text-ink font-medium hover:bg-black/5'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="p-3 rounded-2xl bg-surface-muted flex items-center gap-3">
              <Avatar name={user?.fullName || 'DG'} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink truncate">
                  {user?.fullName}
                </p>
                <p className="text-[11px] text-muted truncate">
                  {user?.position} · {user?.department}
                </p>
              </div>
            </div>
          </aside>
        )}

        {/* Mobile/Tablet Thin Header */}
        {!isDesktop && (
          <header className="h-14 px-4 sm:px-5 max-w-[640px] mx-auto flex items-center">
            <Wordmark variant="on-light" size="md" />
          </header>
        )}

        {/* Main Content */}
        <main className={isDesktop ? 'pl-[248px]' : 'pb-[112px]'}>
          <div
            className={`mx-auto ${
              isDesktop
                ? 'max-w-[960px] px-8 pt-8'
                : 'max-w-[640px] px-4 sm:px-5 pt-2'
            }`}
          >
            {children}
            <footer className="py-8 text-center text-xs text-tertiary">
              © 2026 Dexa Group
            </footer>
          </div>
        </main>

        {/* Mobile/Tablet Floating Glass Tab Bar */}
        {!isDesktop && (
          <nav
            aria-label="Navigasi Utama"
            style={{ WebkitBackdropFilter: 'blur(40px) saturate(150%)' }}
            className="fixed bottom-3 left-4 right-4 mx-auto max-w-[420px] h-16 rounded-[32px] bg-white/70 backdrop-blur-2xl saturate-150 border border-hairline shadow-float z-40 px-2 pb-safe"
          >
            <div className="grid grid-cols-3 h-full items-center">
              {employeeNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    aria-label={item.label}
                    className={({ isActive }) =>
                      `flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-[24px] mx-1 transition-all duration-150 ease-out active:scale-95 ${
                        isActive
                          ? 'bg-brand-soft text-brand font-semibold'
                          : 'text-muted font-medium'
                      }`
                    }
                  >
                    <Icon className="w-[22px] h-[22px]" strokeWidth={1.75} />
                    <span className="text-[11px] leading-none">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    );
  }

  // ================= ADMIN SHELL =================
  return (
    <div className="min-h-[100dvh] bg-background text-ink flex flex-col lg:flex-row">
      {isDesktop && (
        <aside className="w-64 shrink-0 bg-surface border-r border-hairline flex flex-col justify-between sticky top-0 h-[100dvh]">
          <div>
            <div className="px-6 py-5 border-b border-hairline flex items-center justify-between">
              <Wordmark variant="on-light" size="md" />
              <span className="text-[11px] font-medium text-muted uppercase tracking-wider">
                HRD
              </span>
            </div>
            <nav className="p-3 space-y-1">
              {adminDesktopNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={Boolean(item.end)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-control text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-brand text-[#FFFEFC]'
                          : 'text-ink hover:bg-black/5'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? <CountBadge count={item.badge} /> : null}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-hairline space-y-3">
            <div className="flex items-center gap-3">
              <Avatar name={user?.fullName || 'HRD'} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold truncate">{user?.fullName}</p>
                <p className="text-[11px] text-muted truncate">{user?.position}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-control text-xs font-medium text-brand hover:bg-brand/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </aside>
      )}

      <main className={`flex-1 min-w-0 ${!isDesktop ? 'pb-24' : ''}`}>
        <div className="max-w-5xl mx-auto px-4 py-5 md:px-8 md:py-8">
          {children}
        </div>
        <footer className="max-w-5xl mx-auto px-4 md:px-8 py-6 text-center text-xs text-tertiary">
          © 2026 Dexa Group
        </footer>
      </main>

      {!isDesktop && (
        <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/80 backdrop-blur-xl saturate-150 border-t border-hairline pb-safe">
          <div className="flex items-center justify-around h-16 px-1">
            {adminMobileNav.map((item) => {
              const Icon = item.icon;
              const badge = 'badge' in item ? Number(item.badge) : 0;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={Boolean('end' in item ? item.end : false)}
                  className={({ isActive }) =>
                    `relative flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] rounded-xl text-[11px] font-medium transition-colors ${
                      isActive ? 'text-brand' : 'text-muted'
                    }`
                  }
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                    {badge ? (
                      <span className="absolute -top-2 -right-3">
                        <CountBadge count={badge} />
                      </span>
                    ) : null}
                  </div>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className="flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] rounded-xl text-[11px] font-medium text-muted"
            >
              <MoreHorizontal className="w-5 h-5" strokeWidth={1.75} />
              <span>Lainnya</span>
            </button>
          </div>
        </nav>
      )}

      <Sheet open={moreOpen} onClose={() => setMoreOpen(false)} title="Menu Lainnya">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              navigate('/admin/kalender');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-control hover:bg-black/5 text-sm font-medium"
          >
            <CalendarDays className="w-4 h-4 text-muted" />
            <span>Kalender Perusahaan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              navigate('/admin/pengaturan');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-control hover:bg-black/5 text-sm font-medium"
          >
            <Settings className="w-4 h-4 text-muted" />
            <span>Pengaturan Jam Kerja</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              handleLogout();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-control hover:bg-brand/10 text-sm font-medium text-brand"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      </Sheet>
    </div>
  );
};
