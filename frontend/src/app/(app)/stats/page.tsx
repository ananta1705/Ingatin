'use client';

import { useQuery } from '@tanstack/react-query';
import { Award, CheckCircle2, Flame, Zap } from 'lucide-react';
import { TaskListSkeleton } from '@/components/ui/Skeletons';
import { apiRequest } from '@/lib/api';
import type { TaskStatsResult } from '@/lib/types';
import { useAuth } from '@/providers/AuthProvider';

export default function StatsPage() {
  const { user } = useAuth();

  const statsQuery = useQuery({
    queryKey: ['tasks', 'stats'],
    queryFn: () => apiRequest<TaskStatsResult>('/tasks/stats'),
  });

  const totalXp = user?.totalXp ?? 0;
  const level = user?.level ?? Math.floor(totalXp / 100) + 1;
  const xpInCurrentLevel = totalXp % 100;

  const daily = statsQuery.data?.dailyCompleted ?? [];
  const maxDailyCount = Math.max(1, ...daily.map((d) => d.count));

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Statistik & Gamifikasi
        </h1>
        <p className="text-sm font-semibold text-[var(--text-secondary)]">
          Lihat progres XP, level, streak harian, dan produktivitas 7 hari terakhir.
        </p>
      </header>

      {/* Kartu Ringkasan Level & Streak */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-[24px] bg-[var(--pastel-lavender)] p-5 ingatin-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-[var(--text-secondary)]">
              Level Saat Ini
            </span>
            <Award className="h-5 w-5 text-[#5B3CC4]" />
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-[var(--text-primary)]">
            Level {level}
          </p>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/70">
            <div
              style={{ width: `${xpInCurrentLevel}%` }}
              className="h-full rounded-full bg-[#5B3CC4] transition-all"
            />
          </div>
          <p className="mt-1.5 text-xs font-bold text-[var(--text-secondary)]">
            {totalXp} total XP • {100 - xpInCurrentLevel} XP ke level berikutnya
          </p>
        </div>

        <div className="rounded-[24px] bg-[var(--pastel-peach)] p-5 ingatin-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-[var(--text-secondary)]">
              Streak Aktif
            </span>
            <Flame className="h-5 w-5 text-[#C25E00]" />
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-[var(--text-primary)]">
            {user?.currentStreak ?? 0} Hari
          </p>
          <p className="mt-3 text-xs font-bold text-[var(--text-secondary)]">
            Rekor terpanjang: {user?.longestStreak ?? 0} hari beruntun
          </p>
        </div>

        <div className="rounded-[24px] bg-[var(--pastel-mint)] p-5 ingatin-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase text-[var(--text-secondary)]">
              Tugas Tuntas
            </span>
            <CheckCircle2 className="h-5 w-5 text-[#227630]" />
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-[var(--text-primary)]">
            {statsQuery.data?.completedTasks ?? 0}/
            {statsQuery.data?.totalTasks ?? 0}
          </p>
          <p className="mt-3 text-xs font-bold text-[var(--text-secondary)]">
            {statsQuery.data?.overdueTasks ?? 0} tugas masih melewati deadline
          </p>
        </div>
      </section>

      {statsQuery.isLoading ? (
        <TaskListSkeleton count={2} />
      ) : (
        <>
          {/* Grafik Batang 7 Hari Terakhir */}
          <section className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Tugas Selesai (7 Hari Terakhir)
                </h2>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  Dihitung menurut zona waktu Asia/Jakarta
                </p>
              </div>
              <Zap className="h-5 w-5 text-[#F5A524]" />
            </div>

            <div className="mt-6 grid grid-cols-7 items-end gap-2 sm:gap-4">
              {daily.map((item) => {
                const heightPct = Math.round((item.count / maxDailyCount) * 100);
                return (
                  <div
                    key={item.date}
                    className="flex flex-col items-center gap-2"
                  >
                    <span className="text-xs font-extrabold text-[var(--text-primary)]">
                      {item.count}
                    </span>
                    <div className="flex h-36 w-full max-w-[44px] items-end rounded-2xl bg-[var(--surface-warm)] p-1">
                      <div
                        style={{
                          height: `${item.count === 0 ? 8 : Math.max(16, heightPct)}%`,
                        }}
                        className={`w-full rounded-xl transition-all ${
                          item.count > 0
                            ? 'bg-[#1F6FD1]'
                            : 'bg-[var(--border-warm)]/60'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Breakdown per Kategori */}
          <section className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-5 ingatin-shadow">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Progres per Kategori
            </h2>
            <div className="mt-4 space-y-3">
              {(statsQuery.data?.byCategory ?? []).map((cat) => {
                const pct =
                  cat.total > 0
                    ? Math.round((cat.completed / cat.total) * 100)
                    : 0;
                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="flex items-center gap-2 text-[var(--text-primary)]">
                        <span
                          style={{ backgroundColor: cat.color }}
                          className="h-3 w-3 rounded-full"
                        />
                        {cat.name}
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {cat.completed}/{cat.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-warm)]">
                      <div
                        style={{
                          width: `${pct}%`,
                          backgroundColor: cat.color,
                        }}
                        className="h-full rounded-full transition-all"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
