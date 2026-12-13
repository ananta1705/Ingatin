'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  CalendarDays,
  CheckSquare,
  FolderKanban,
  Home,
  Link2,
  LogOut,
  Moon,
  Repeat,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { MiniMascotBadge } from '@/components/illustrations/IngatinArtwork';
import { useReminders } from '@/hooks/useReminders';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/providers/ThemeProvider';

const SIDEBAR_ITEMS = [
  { href: '/', label: 'Beranda', icon: Home },
  { href: '/tasks', label: 'Tugas', icon: CheckSquare },
  { href: '/calendar', label: 'Kalender', icon: CalendarDays },
  { href: '/routines', label: 'Rutinitas', icon: Repeat },
  { href: '/categories', label: 'Kategori', icon: FolderKanban },
  { href: '/reminders', label: 'Pengingat', icon: Bell },
  { href: '/stats', label: 'Statistik', icon: BarChart3 },
  { href: '/links', label: 'Link', icon: Link2 },
  { href: '/profile', label: 'Profil', icon: UserCircle2 },
];

const MOBILE_NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/tasks', label: 'Tugas', icon: CheckSquare },
  { href: '/calendar', label: 'Kalender', icon: CalendarDays },
  { href: '/profile', label: 'Profil', icon: UserCircle2 },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const reminders = useReminders(Boolean(user));

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col md:flex-row">
      {/* Sidebar Kiri untuk Desktop (md ke atas) */}
      <aside className="hidden md:flex md:w-[240px] md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[var(--border-warm)] md:bg-[var(--surface-warm)]/90 md:px-4 md:py-5 md:sticky md:top-0 md:h-screen">
        <div className="space-y-6 overflow-y-auto pr-1">
          <Link href="/" className="flex items-center gap-3 px-2">
            <MiniMascotBadge />
            <div>
              <span className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Ingatin
              </span>
              <p className="text-[11px] font-bold text-[var(--text-secondary)]">
                Pengingat & Rutinitas
              </p>
            </div>
          </Link>

          <nav aria-label="Menu utama" className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[44px] items-center justify-between rounded-2xl px-3.5 text-sm font-bold transition ${
                    isActive
                      ? 'bg-[var(--pastel-peach)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.href === '/reminders' && reminders.totalBadgeCount > 0 ? (
                    <span className="rounded-full bg-[#E5484D] px-2 py-0.5 text-[11px] font-extrabold text-white">
                      {reminders.totalBadgeCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[var(--border-warm)] pt-4">
          {user ? (
            <div className="rounded-2xl bg-[var(--surface-card)] p-3 border border-[var(--border-warm)]">
              <p className="truncate text-sm font-extrabold text-[var(--text-primary)]">
                {user.name}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                Level {user.level} • {user.totalXp} XP
              </p>
            </div>
          ) : null}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
              }
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] px-3 text-xs font-bold text-[var(--text-primary)] transition active:scale-95"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#F5A524]" />
                  <span>Terang</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#1F6FD1]" />
                  <span>Gelap</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar dari akun"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[#E5484D]/30 bg-[#FFE2E2]/70 px-3 text-xs font-bold text-[#9A1E22] transition active:scale-95 hover:bg-[#FFE2E2]"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Konten utama */}
      <div className="min-w-0 flex-1 px-4 pt-4 pb-28 md:px-6 md:py-6">
        {children}
      </div>

      {/* Bottom Navigation Pil Melayang (hanya tampil di HP) */}
      <nav
        aria-label="Navigasi bawah"
        className="pointer-events-none fixed right-3 bottom-3 left-3 z-40 flex justify-center md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="pointer-events-auto flex w-full max-w-md items-center justify-between gap-1 rounded-full border border-[#3B2F25]/25 bg-[var(--surface-card)]/95 p-1.5 backdrop-blur-md ingatin-shadow">
          {MOBILE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 text-xs font-extrabold transition active:scale-95 ${
                  isActive
                    ? 'bg-[var(--pastel-peach)] text-[#3B2F25] dark:text-[#FAF3E3]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {isActive ? <span>{item.label}</span> : null}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
