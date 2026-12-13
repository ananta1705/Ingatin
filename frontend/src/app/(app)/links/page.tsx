'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Link2 } from 'lucide-react';
import { EmptyStateArtwork } from '@/components/illustrations/IngatinArtwork';
import { TaskListSkeleton } from '@/components/ui/Skeletons';
import { apiRequest } from '@/lib/api';
import { formatShortDateTime } from '@/lib/date-utils';
import type { TaskListResult } from '@/lib/types';

function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function LinksPage() {
  const tasksQuery = useQuery({
    queryKey: ['tasks', 'links-only'],
    queryFn: () => apiRequest<TaskListResult>('/tasks?limit=100'),
  });

  const tasksWithLinks = useMemo(() => {
    return (tasksQuery.data?.items ?? []).filter((t) => isSafeHttpUrl(t.link));
  }, [tasksQuery.data]);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Kumpulan Link Tugas
        </h1>
        <p className="text-sm font-semibold text-[var(--text-secondary)]">
          Akses cepat tautan GitHub, Meet, portal kuliah, atau referensi yang terpasang pada tugasmu.
        </p>
      </header>

      {tasksQuery.isLoading ? (
        <TaskListSkeleton count={3} />
      ) : tasksWithLinks.length === 0 ? (
        <div className="flex flex-col items-center rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] px-6 py-12 text-center ingatin-shadow">
          <EmptyStateArtwork />
          <h2 className="mt-3 font-display text-lg font-semibold text-[var(--text-primary)]">
            Belum ada tugas dengan link
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Tambahkan URL https:// saat membuat atau mengubah tugas agar muncul di sini.
          </p>
          <Link
            href="/tasks"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#1F6FD1] px-5 text-sm font-extrabold text-white"
          >
            Kelola Tugas
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {tasksWithLinks.map((task) => (
            <a
              key={task.id}
              href={task.link ?? '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[76px] items-center justify-between gap-3 rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow transition hover:-translate-y-0.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--pastel-sky)] text-[#0E5678]">
                  <Link2 className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-[var(--text-primary)]">
                    {task.title}
                  </p>
                  <p className="truncate text-xs font-semibold text-[#1F6FD1] dark:text-[#7CC0FF]">
                    {task.link}
                  </p>
                  <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {formatShortDateTime(task.dueAt)}
                  </p>
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
