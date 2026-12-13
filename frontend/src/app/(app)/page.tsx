'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronRight,
  Copy,
  Flame,
  FolderKanban,
  Link2,
  MoreHorizontal,
  Moon,
  Plus,
  Repeat,
  Sun,
  Zap,
} from 'lucide-react';
import { MonthlyCalendarGrid } from '@/components/calendar/MonthlyCalendarGrid';
import {
  HeroSceneArtwork,
  MiniMascotBadge,
} from '@/components/illustrations/IngatinArtwork';
import {
  TaskFormSheet,
  type TaskFormSubmitPayload,
} from '@/components/tasks/TaskFormSheet';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { DashboardSkeleton } from '@/components/ui/Skeletons';
import { useReminders } from '@/hooks/useReminders';
import { apiRequest } from '@/lib/api';
import {
  formatCountdownHMS,
  formatIndonesianFullDate,
  formatTimeHHMM,
  getTaskStatusBadge,
} from '@/lib/date-utils';
import { getDailyQuote } from '@/lib/quotes';
import type {
  Category,
  CompleteTaskResult,
  Task,
  TaskListResult,
  TaskSummaryResult,
} from '@/lib/types';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';

const MENU_ITEMS = [
  {
    href: '/tasks',
    label: 'Tugas',
    icon: CheckSquare,
    bg: '#8B5CF6',
  },
  {
    href: '/calendar',
    label: 'Kalender',
    icon: CalendarDays,
    bg: '#0EA5E9',
  },
  {
    href: '/routines',
    label: 'Rutinitas',
    icon: Repeat,
    bg: '#EC7A49',
  },
  {
    href: '/categories',
    label: 'Kategori',
    icon: FolderKanban,
    bg: '#3FA34D',
  },
  {
    href: '/reminders',
    label: 'Pengingat',
    icon: Bell,
    bg: '#F5A524',
  },
  {
    href: '/stats',
    label: 'Statistik',
    icon: BarChart3,
    bg: '#D97706',
  },
  {
    href: '/links',
    label: 'Link',
    icon: Link2,
    bg: '#1F6FD1',
  },
  {
    href: '/profile',
    label: 'Lainnya',
    icon: MoreHorizontal,
    bg: '#6366F1',
  },
];

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const reminders = useReminders(Boolean(user));

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedHeroTaskId, setSelectedHeroTaskId] = useState<string | null>(
    null,
  );
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [defaultDateIso, setDefaultDateIso] = useState<string | undefined>(
    undefined,
  );
  const [celebrationXp, setCelebrationXp] = useState<number | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const summaryQuery = useQuery({
    queryKey: ['tasks', 'summary'],
    queryFn: () => apiRequest<TaskSummaryResult>('/tasks/summary'),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiRequest<Category[]>('/categories'),
  });

  const monthRange = useMemo(() => {
    const start = startOfWeek(startOfMonth(calendarMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(calendarMonth), { weekStartsOn: 1 });
    return {
      from: start.toISOString(),
      to: end.toISOString(),
    };
  }, [calendarMonth]);

  const monthTasksQuery = useQuery({
    queryKey: ['tasks', 'calendar-mini', monthRange.from, monthRange.to],
    queryFn: () =>
      apiRequest<TaskListResult>(
        `/tasks?from=${encodeURIComponent(monthRange.from)}&to=${encodeURIComponent(monthRange.to)}&limit=100`,
      ),
  });

  const completeMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest<CompleteTaskResult>(`/tasks/${taskId}/complete`, {
        method: 'PATCH',
      }),
    onSuccess: (res) => {
      setUser(res.user);
      setSelectedHeroTaskId(null);
      setCelebrationXp(res.xpEarned);
      window.setTimeout(() => setCelebrationXp(null), 1200);
      showToast(
        res.bonusXp > 0
          ? `Tugas selesai! +${res.xpEarned} XP (termasuk +${res.bonusXp} bonus harian)`
          : `Tugas selesai! +${res.xpEarned} XP`,
        'success',
      );
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (err: Error) => {
      showToast(err.message, 'error');
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (payload: TaskFormSubmitPayload) =>
      apiRequest<Task>('/tasks', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: () => {
      setIsFormOpen(false);
      showToast('Tugas baru berhasil ditambahkan.', 'success');
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (err: Error) => {
      showToast(err.message, 'error');
    },
  });

  const summary = summaryQuery.data;
  const heroChips = summary?.todayTasks ?? [];
  const activeHeroTask =
    heroChips.find((t) => t.id === selectedHeroTaskId) ??
    summary?.nextTask ??
    heroChips[0] ??
    null;

  const countdown = activeHeroTask
    ? formatCountdownHMS(activeHeroTask.dueAt, nowMs)
    : null;
  const activeBadge = activeHeroTask
    ? getTaskStatusBadge(activeHeroTask, new Date(nowMs))
    : null;

  const todayProgressRatio =
    summary && summary.todayTotal > 0
      ? Math.min(1, summary.todayCompleted / summary.todayTotal)
      : 0;
  const ringCircumference = 2 * Math.PI * 16;
  const ringOffset = ringCircumference * (1 - todayProgressRatio);

  const selectedDayTasks = useMemo(() => {
    const items = monthTasksQuery.data?.items ?? [];
    return items.filter((task) => isSameDay(new Date(task.dueAt), selectedDate));
  }, [monthTasksQuery.data, selectedDate]);

  const dailyQuote = useMemo(() => getDailyQuote(new Date(nowMs)), [nowMs]);
  const firstName = user?.name.split(' ')[0] ?? 'Teman';

  const handleCopyQuote = async () => {
    try {
      await navigator.clipboard.writeText(
        `"${dailyQuote.text}" — ${dailyQuote.author}`,
      );
      showToast('Kutipan harian disalin ke clipboard.', 'success');
    } catch {
      showToast('Tidak dapat menyalin kutipan.', 'error');
    }
  };

  if (summaryQuery.isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <ConfettiBurst
        visible={celebrationXp !== null}
        xpAmount={celebrationXp}
      />

      {/* Kolom Tengah Utama */}
      <div className="min-w-0 flex-1 space-y-5">
        {/* 1. Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-[28px]">
              Halo, {firstName}
            </h1>
            <p className="text-xs font-semibold capitalize text-[var(--text-secondary)] sm:text-sm">
              {formatIndonesianFullDate(new Date(nowMs))}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
              }
              className="flex h-11 w-11 items-center justify-center rounded-[16px] border border-[var(--border-warm)] bg-[var(--surface-card)] text-[var(--text-primary)] transition active:scale-95 md:hidden"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-[#F5A524]" />
              ) : (
                <Moon className="h-5 w-5 text-[#1F6FD1]" />
              )}
            </button>

            <Link
              href="/reminders"
              aria-label={`Pengingat aktif (${reminders.totalBadgeCount})`}
              className="relative flex h-11 w-11 items-center justify-center rounded-[16px] bg-[var(--pastel-peach)] text-[#8A4F00] transition active:scale-95 hover:brightness-95"
            >
              <Bell className="h-5 w-5" />
              {reminders.totalBadgeCount > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E5484D] px-1 text-[10px] font-extrabold text-white">
                  {reminders.totalBadgeCount}
                </span>
              ) : null}
            </Link>
          </div>
        </header>

        {/* Banner pengingat in-app jika ada tugas jatuh tempo hari ini atau terlambat */}
        {(reminders.dueToday.length > 0 || reminders.overdue.length > 0) && (
          <Link
            href="/reminders"
            className="flex min-h-[44px] items-center justify-between gap-3 rounded-2xl border border-[#F5A524]/40 bg-[var(--pastel-peach)]/75 px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] transition hover:brightness-95 sm:text-sm"
          >
            <span className="flex items-center gap-2">
              <Bell className="h-4 w-4 shrink-0 text-[#B45309]" />
              <span>
                {reminders.dueToday.length > 0
                  ? `Ada ${reminders.dueToday.length} tugas jatuh tempo hari ini`
                  : `Ada ${reminders.overdue.length} tugas melewati deadline`}
                {reminders.dueToday.length > 0 && reminders.overdue.length > 0
                  ? ` (${reminders.overdue.length} terlambat)`
                  : ''}
                .
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0" />
          </Link>
        )}

        {/* 2. Kartu Hero Gradient Biru */}
        <section
          aria-label="Countdown deadline terdekat"
          className="ingatin-hero-gradient relative min-h-[232px] overflow-hidden rounded-[28px] p-5 text-white ingatin-shadow"
        >
          <HeroSceneArtwork />

          <div className="relative z-10 flex flex-col justify-between gap-4">
            {activeHeroTask && countdown ? (
              <>
                <div className="pr-24 sm:pr-32">
                  <Link
                    href="/tasks"
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-white/90 hover:text-white"
                  >
                    <span>
                      {activeHeroTask.category?.name ?? 'Semua Tugas'}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>

                  <p className="mt-1 font-display text-[40px] leading-none font-semibold tracking-tight text-white tabular-nums sm:text-[44px]">
                    {countdown.isOverdue ? `-${countdown.text}` : countdown.text}
                  </p>

                  <p className="mt-1.5 line-clamp-1 text-xs font-semibold text-white/90 sm:text-sm">
                    {countdown.isOverdue
                      ? `Melewati deadline ${activeHeroTask.title}`
                      : `Waktu tersisa sebelum deadline ${activeHeroTask.title}`}
                  </p>
                </div>

                {/* Baris 5 chip tugas terdekat */}
                {heroChips.length > 0 ? (
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {heroChips.slice(0, 5).map((chip) => {
                      const isActive = chip.id === activeHeroTask.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setSelectedHeroTaskId(chip.id)}
                          className={`flex min-h-[52px] flex-col items-center justify-center rounded-2xl px-1.5 py-1.5 text-center transition active:scale-95 ${
                            isActive
                              ? 'border-2 border-white bg-white/25'
                              : 'border border-white/20 bg-white/10 hover:bg-white/20'
                          }`}
                        >
                          <span className="text-[11px] font-extrabold text-white">
                            {formatTimeHHMM(chip.dueAt)}
                          </span>
                          <span className="mt-0.5 line-clamp-1 w-full text-[10px] font-semibold text-white/90">
                            {chip.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                {/* Baris bawah hero: judul aktif + badge + tombol pil Selesai */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-white drop-shadow-xs">
                      {activeHeroTask.title}
                    </p>
                    {activeBadge ? (
                      <span
                        className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          activeBadge.tone === 'overdue'
                            ? 'bg-[#F5A524] text-[#3B2F25]'
                            : 'bg-white/20 text-white'
                        }`}
                      >
                        {activeBadge.label}
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    disabled={completeMutation.isPending}
                    onClick={() => completeMutation.mutate(activeHeroTask.id)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white px-5 text-sm font-extrabold text-[#0B3C91] shadow-md transition active:scale-95 hover:bg-[#FFF9EC] disabled:opacity-60"
                  >
                    <Check className="h-4 w-4" strokeWidth={3} />
                    <span>
                      {completeMutation.isPending ? 'Menyimpan...' : 'Selesai'}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex min-h-[180px] flex-col items-start justify-between pr-24">
                <div>
                  <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">
                    Semua Beres!
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-white">
                    Belum ada deadline aktif
                  </h2>
                  <p className="mt-1 text-sm text-white/90">
                    Tambahkan tugas baru atau pakai template rutinitas harianmu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDefaultDateIso(undefined);
                    setIsFormOpen(true);
                  }}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 text-sm font-extrabold text-[#0B3C91] shadow-md transition active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Tugas</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 3. Judul Menu + Grid 4 Kolom x 2 Baris */}
        <section aria-labelledby="menu-heading">
          <div className="flex items-center justify-between">
            <h2
              id="menu-heading"
              className="font-display text-lg font-semibold text-[var(--text-primary)]"
            >
              Menu
            </h2>
            <button
              type="button"
              onClick={() => {
                setDefaultDateIso(undefined);
                setIsFormOpen(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#1F6FD1] px-4 text-xs font-extrabold text-white transition active:scale-95 hover:bg-[#195db0]"
            >
              <Plus className="h-4 w-4" />
              <span>Tugas Baru</span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-3">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col items-center gap-1.5 rounded-2xl py-1 text-center transition active:scale-95"
                >
                  <span
                    style={{ backgroundColor: item.bg }}
                    className="flex h-14 w-14 items-center justify-center rounded-[16px] text-white shadow-sm transition group-hover:-translate-y-0.5"
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. Tiga Kartu Statistik Sejajar */}
        <section
          aria-label="Statistik harian"
          className="grid grid-cols-3 gap-2.5 sm:gap-3"
        >
          <div className="rounded-[20px] bg-[var(--pastel-peach)] p-3.5 ingatin-shadow">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/60 text-[#C25E00]">
              <Flame className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-xl font-semibold text-[var(--text-primary)]">
              {user?.currentStreak ?? 0}
            </p>
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">
              hari beruntun
            </p>
          </div>

          <div className="rounded-[20px] bg-[var(--pastel-lavender)] p-3.5 ingatin-shadow">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/60 text-[#5B3CC4]">
              <Zap className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-xl font-semibold text-[var(--text-primary)]">
              +{summary?.xpToday ?? 0}
            </p>
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">
              XP hari ini
            </p>
          </div>

          <div className="rounded-[20px] bg-[var(--pastel-mint)] p-3.5 ingatin-shadow">
            <div className="relative flex h-9 w-9 items-center justify-center">
              <svg className="h-9 w-9 -rotate-90" viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="4"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="#3FA34D"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
            </div>
            <p className="mt-1.5 font-display text-xl font-semibold text-[var(--text-primary)]">
              {summary?.todayCompleted ?? 0}/{summary?.todayTotal ?? 0}
            </p>
            <p className="text-[11px] font-bold text-[var(--text-secondary)]">
              tugas hari ini
            </p>
          </div>
        </section>

        {/* 5. Kartu Kutipan Harian Pastel Sky */}
        <section
          aria-label="Kutipan produktivitas hari ini"
          className="rounded-[24px] bg-[var(--pastel-sky)] p-4 ingatin-shadow sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold tracking-wider uppercase text-[#0E5678] dark:text-[#A4DDF5]">
                KUTIPAN HARI INI
              </span>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[10px] font-extrabold text-[#0E5678]">
                {dailyQuote.category}
              </span>
            </div>
            <MiniMascotBadge />
          </div>

          <blockquote className="mt-2 text-sm font-bold leading-relaxed text-[var(--text-primary)] sm:text-base">
            “{dailyQuote.text}”
          </blockquote>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              — {dailyQuote.author}
            </span>
            <button
              type="button"
              onClick={handleCopyQuote}
              aria-label="Salin kutipan hari ini"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white/85 px-4 text-xs font-extrabold text-[#0B3C91] transition active:scale-95 hover:bg-white"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Salin</span>
            </button>
          </div>
        </section>
      </div>

      {/* Kolom Kanan Desktop: Mini Kalender & Daftar Tugas Tanggal Terpilih */}
      <aside className="hidden lg:block lg:w-[350px] lg:shrink-0 lg:space-y-4">
        <MonthlyCalendarGrid
          compact
          currentMonth={calendarMonth}
          selectedDate={selectedDate}
          tasks={monthTasksQuery.data?.items ?? []}
          onMonthChange={setCalendarMonth}
          onSelectDate={setSelectedDate}
        />

        <section className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Jadwal {format(selectedDate, 'd MMM')}
              </h3>
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                {selectedDayTasks.length} tugas terjadwal
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const chosen = new Date(selectedDate);
                chosen.setHours(9, 0, 0, 0);
                setDefaultDateIso(chosen.toISOString());
                setIsFormOpen(true);
              }}
              aria-label="Tambah tugas di tanggal terpilih"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1F6FD1] text-white transition active:scale-95 hover:bg-[#195db0]"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          {selectedDayTasks.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-[var(--surface-warm)] p-4 text-center text-xs font-semibold text-[var(--text-secondary)]">
              Belum ada tugas pada tanggal ini.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {selectedDayTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-warm)] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate text-xs font-extrabold ${
                        task.status === 'done'
                          ? 'line-through text-[var(--text-secondary)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {formatTimeHHMM(task.dueAt)}
                      {task.category ? ` • ${task.category.name}` : ''}
                    </p>
                  </div>
                  {task.status === 'todo' ? (
                    <button
                      type="button"
                      onClick={() => completeMutation.mutate(task.id)}
                      aria-label={`Selesaikan ${task.title}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1F6FD1] text-[#1F6FD1] hover:bg-[#1F6FD1] hover:text-white"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  ) : (
                    <span className="rounded-full bg-[#CDEFC8] px-2 py-0.5 text-[10px] font-extrabold text-[#1E5629]">
                      Selesai
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>

      <TaskFormSheet
        open={isFormOpen}
        defaultDateIso={defaultDateIso}
        categories={categoriesQuery.data ?? []}
        isSubmitting={createTaskMutation.isPending}
        onClose={() => setIsFormOpen(false)}
        onSubmit={async (payload) => {
          await createTaskMutation.mutateAsync(payload);
        }}
      />
    </div>
  );
}
