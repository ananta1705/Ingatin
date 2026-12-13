'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlarmClock, Bell, BellRing, Check } from 'lucide-react';
import { EmptyStateArtwork } from '@/components/illustrations/IngatinArtwork';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { TaskListSkeleton } from '@/components/ui/Skeletons';
import { useReminders } from '@/hooks/useReminders';
import { apiRequest } from '@/lib/api';
import { formatShortDateTime } from '@/lib/date-utils';
import type { CompleteTaskResult, Task } from '@/lib/types';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

export default function RemindersPage() {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const reminders = useReminders(Boolean(user));
  const [celebrationXp, setCelebrationXp] = useState<number | null>(null);

  const completeMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<CompleteTaskResult>(`/tasks/${taskId}/complete`, {
        method: 'PATCH',
      }),
    onSuccess: (res) => {
      setUser(res.user);
      setCelebrationXp(res.xpEarned);
      window.setTimeout(() => setCelebrationXp(null), 1200);
      showToast(`Tugas selesai! +${res.xpEarned} XP`, 'success');
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const snoozeMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<Task>(`/tasks/${taskId}/snooze`, { method: 'PATCH' }),
    onSuccess: () => {
      showToast('Tugas ditunda 1 hari.', 'info');
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (err: Error) => showToast(err.message, 'error'),
  });

  const handleEnableNotifications = async () => {
    const perm = await reminders.requestBrowserNotification();
    if (perm === 'granted') {
      showToast('Notifikasi browser diaktifkan saat tab terbuka.', 'success');
    } else if (perm === 'denied') {
      showToast('Izin notifikasi ditolak di pengaturan browser.', 'error');
    } else if (perm === 'unsupported') {
      showToast('Browser ini tidak mendukung Notification API.', 'info');
    }
  };

  const renderSection = (
    title: string,
    items: Task[],
    badgeClass: string,
    emptyText: string,
  ) => (
    <section className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          {title}
        </h2>
        <span className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${badgeClass}`}>
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-[var(--surface-warm)] p-4 text-sm font-semibold text-[var(--text-secondary)]">
          {emptyText}
        </p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {items.map((task) => (
            <li
              key={task.id}
              className="flex flex-col gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-[var(--text-primary)]">
                  {task.title}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {formatShortDateTime(task.dueAt)}
                  {task.category ? ` • ${task.category.name}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  disabled={snoozeMutation.isPending}
                  onClick={() => snoozeMutation.mutate(task.id)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-[var(--surface-card)] px-4 text-xs font-extrabold text-[var(--text-primary)] transition active:scale-95"
                >
                  <AlarmClock className="h-3.5 w-3.5" />
                  <span>Tunda 1 hari</span>
                </button>
                <button
                  type="button"
                  disabled={completeMutation.isPending}
                  onClick={() => completeMutation.mutate(task.id)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#3FA34D] px-4 text-xs font-extrabold text-white transition active:scale-95"
                >
                  <Check className="h-4 w-4" />
                  <span>Selesai</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="space-y-5">
      <ConfettiBurst
        visible={celebrationXp !== null}
        xpAmount={celebrationXp}
      />

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Pengingat In-App
          </h1>
          <p className="text-sm font-semibold text-[var(--text-secondary)]">
            Pantau tugas terlambat, jatuh tempo hari ini, dan 24 jam ke depan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleEnableNotifications}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F5A524] px-5 text-xs font-extrabold text-[#3B2F25] shadow-xs transition active:scale-95 hover:brightness-95"
        >
          {reminders.notificationPermission === 'granted' ? (
            <>
              <BellRing className="h-4 w-4" />
              <span>Notifikasi Browser Aktif</span>
            </>
          ) : (
            <>
              <Bell className="h-4 w-4" />
              <span>Aktifkan notifikasi browser</span>
            </>
          )}
        </button>
      </header>

      {reminders.isLoading ? (
        <TaskListSkeleton count={3} />
      ) : reminders.overdue.length === 0 &&
        reminders.dueToday.length === 0 &&
        reminders.upcoming24h.length === 0 ? (
        <div className="flex flex-col items-center rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] px-6 py-12 text-center ingatin-shadow">
          <EmptyStateArtwork />
          <h2 className="mt-3 font-display text-lg font-semibold text-[var(--text-primary)]">
            Tidak ada pengingat mendesak
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Semua tugas untuk hari ini dan 24 jam ke depan aman terkendali.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {renderSection(
            'Terlambat',
            reminders.overdue,
            'bg-[#FFE2E2] text-[#A82024]',
            'Bagus! Tidak ada tugas yang terlambat.',
          )}
          {renderSection(
            'Hari Ini',
            reminders.dueToday,
            'bg-[#FFE3C2] text-[#7D4B00]',
            'Tidak ada deadline tersisa untuk hari ini.',
          )}
          {renderSection(
            'Segera (24 Jam ke Depan)',
            reminders.upcoming24h,
            'bg-[#CFEBF6] text-[#114D69]',
            'Belum ada tugas mendesak dalam 24 jam ke depan.',
          )}
        </div>
      )}
    </div>
  );
}
