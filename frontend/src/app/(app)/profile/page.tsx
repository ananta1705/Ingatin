'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  Bell,
  ChevronRight,
  Flame,
  FolderKanban,
  LogOut,
  Moon,
  Repeat,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { MiniMascotBadge } from '@/components/illustrations/IngatinArtwork';
import { useReminders } from '@/hooks/useReminders';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const reminders = useReminders(Boolean(user));

  const handleLogout = () => {
    logout();
    showToast('Kamu telah keluar dari akun.', 'info');
    router.replace('/login');
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Profil & Pengaturan
        </h1>
        <p className="text-sm font-semibold text-[var(--text-secondary)]">
          Informasi akun, preferensi tampilan, dan pintasan fitur lainnya.
        </p>
      </header>

      {/* Kartu Profil */}
      <section className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow">
        <div className="flex items-center gap-4">
          <MiniMascotBadge />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-xl font-semibold text-[var(--text-primary)]">
              {user?.name}
            </h2>
            <p className="truncate text-sm font-semibold text-[var(--text-secondary)]">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[var(--pastel-lavender)] p-3 text-center">
            <Award className="mx-auto h-4 w-4 text-[#5B3CC4]" />
            <p className="mt-1 font-display text-lg font-semibold">
              Lv. {user?.level ?? 1}
            </p>
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">
              {user?.totalXp ?? 0} XP
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--pastel-peach)] p-3 text-center">
            <Flame className="mx-auto h-4 w-4 text-[#C25E00]" />
            <p className="mt-1 font-display text-lg font-semibold">
              {user?.currentStreak ?? 0}
            </p>
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">
              Streak Aktif
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--pastel-mint)] p-3 text-center">
            <ShieldCheck className="mx-auto h-4 w-4 text-[#227630]" />
            <p className="mt-1 font-display text-lg font-semibold">JWT</p>
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">
              Sesi Aktif
            </p>
          </div>
        </div>
      </section>

      {/* Pengaturan Cepat */}
      <section className="space-y-2 rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm font-bold transition hover:bg-[var(--surface-warm)]"
        >
          <span className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-[#F5A524]" />
            ) : (
              <Moon className="h-5 w-5 text-[#1F6FD1]" />
            )}
            <span>
              Tema Tampilan ({theme === 'dark' ? 'Mode Gelap' : 'Mode Terang'})
            </span>
          </span>
          <span className="rounded-full bg-[var(--pastel-peach)] px-3 py-1 text-xs font-extrabold text-[#3B2F25]">
            Ubah
          </span>
        </button>

        <button
          type="button"
          onClick={async () => {
            const res = await reminders.requestBrowserNotification();
            showToast(
              res === 'granted'
                ? 'Notifikasi browser aktif!'
                : 'Izin notifikasi tidak diaktifkan.',
              res === 'granted' ? 'success' : 'info',
            );
          }}
          className="flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm font-bold transition hover:bg-[var(--surface-warm)]"
        >
          <span className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-[#F5A524]" />
            <span>Notifikasi Browser</span>
          </span>
          <span className="text-xs font-extrabold text-[var(--text-secondary)]">
            {reminders.notificationPermission === 'granted'
              ? 'Aktif'
              : 'Minta Izin'}
          </span>
        </button>

        <Link
          href="/routines"
          className="flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3 py-2 text-sm font-bold transition hover:bg-[var(--surface-warm)]"
        >
          <span className="flex items-center gap-3">
            <Repeat className="h-5 w-5 text-[#EC7A49]" />
            <span>Template Rutinitas</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" />
        </Link>

        <Link
          href="/categories"
          className="flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3 py-2 text-sm font-bold transition hover:bg-[var(--surface-warm)]"
        >
          <span className="flex items-center gap-3">
            <FolderKanban className="h-5 w-5 text-[#3FA34D]" />
            <span>Kelola Kategori</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[var(--text-secondary)]" />
        </Link>
      </section>

      <button
        type="button"
        onClick={handleLogout}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#E5484D] px-6 text-sm font-extrabold text-white transition active:scale-95 hover:bg-[#cc3a3f]"
      >
        <LogOut className="h-4 w-4" />
        <span>Keluar dari Akun</span>
      </button>
    </div>
  );
}
