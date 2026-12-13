'use client';

import { useState } from 'react';
import {
  AlarmClock,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Pencil,
  Repeat,
  Trash2,
} from 'lucide-react';
import {
  formatShortDateTime,
  getPriorityLabel,
  getRepeatRuleLabel,
  getTaskStatusBadge,
} from '@/lib/date-utils';
import type { Task } from '@/lib/types';

function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface TaskCardProps {
  task: Task;
  onComplete: (task: Task) => void;
  onSnooze: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string, isDone: boolean) => void;
  isBusy?: boolean;
}

export function TaskCard({
  task,
  onComplete,
  onSnooze,
  onEdit,
  onDelete,
  onToggleSubtask,
  isBusy = false,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);

  const badge = getTaskStatusBadge(task);
  const isDone = task.status === 'done';
  const totalSubtasks = task.subtasks?.length ?? 0;
  const doneSubtasks = task.subtasks?.filter((s) => s.isDone).length ?? 0;
  const stripColor = task.category?.color ?? '#8A7B6B';

  const statusBadgeClass: Record<typeof badge.tone, string> = {
    done: 'bg-[#CDEFC8] text-[#1E5629] dark:bg-[#213B24] dark:text-[#BDF0B6]',
    overdue: 'bg-[#FFE2E2] text-[#A82024] dark:bg-[#4A1F21] dark:text-[#FFC5C5]',
    today: 'bg-[#FFE3C2] text-[#7D4B00] dark:bg-[#47321D] dark:text-[#FFD699]',
    tomorrow: 'bg-[#CFEBF6] text-[#114D69] dark:bg-[#1E3845] dark:text-[#BAE5F5]',
    upcoming: 'bg-[#E4DBFF] text-[#3F2D75] dark:bg-[#342B4D] dark:text-[#DCD2FF]',
  };

  const priorityClass: Record<Task['priority'], string> = {
    high: 'bg-[#FFE2E2] text-[#A82024] dark:bg-[#4A1F21] dark:text-[#FFC5C5]',
    medium: 'bg-[#FFF0CC] text-[#7D4B00] dark:bg-[#47321D] dark:text-[#FFD699]',
    low: 'bg-[var(--surface-warm)] text-[var(--text-secondary)]',
  };

  return (
    <article className="relative overflow-hidden rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow transition duration-200">
      {/* Strip warna kategori di sisi kiri */}
      <span
        aria-hidden="true"
        style={{ backgroundColor: stripColor }}
        className="absolute top-3 bottom-3 left-2 w-1.5 rounded-full"
      />

      <div className="flex items-start gap-3 pl-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {task.category ? (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: `${task.category.color}20`,
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: task.category.color }}
                />
                {task.category.name}
              </span>
            ) : null}

            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadgeClass[badge.tone]}`}
            >
              {badge.label}
            </span>

            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${priorityClass[task.priority]}`}
            >
              Prioritas {getPriorityLabel(task.priority)}
            </span>
          </div>

          <h3
            className={`mt-2 text-base font-extrabold leading-snug ${
              isDone
                ? 'line-through text-[var(--text-secondary)]'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {task.title}
          </h3>

          {task.description ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {task.description}
            </p>
          ) : null}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatShortDateTime(task.dueAt)}
            </span>

            {task.repeatRule !== 'none' ? (
              <span className="inline-flex items-center gap-1">
                <Repeat className="h-3.5 w-3.5" />
                {getRepeatRuleLabel(task.repeatRule)}
              </span>
            ) : null}

            {totalSubtasks > 0 ? (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-full bg-[var(--surface-warm)] px-2.5 py-0.5 text-[var(--text-primary)] hover:bg-[var(--pastel-peach)]/60"
              >
                <span>
                  Checklist {doneSubtasks}/{totalSubtasks}
                </span>
                {expanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            ) : null}

            {isSafeHttpUrl(task.link) ? (
              <a
                href={task.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#1F6FD1] underline-offset-2 hover:underline dark:text-[#7CC0FF]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Buka Link</span>
              </a>
            ) : null}
          </div>
        </div>

        {/* Checkbox bulat besar di kanan (minimal 44x44px area sentuh) */}
        <button
          type="button"
          disabled={isDone || isBusy}
          onClick={() => onComplete(task)}
          aria-label={
            isDone
              ? `Tugas ${task.title} sudah selesai`
              : `Tandai tugas ${task.title} selesai`
          }
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 ${
            isDone
              ? 'border-[#3FA34D] bg-[#3FA34D] text-white'
              : 'border-[#1F6FD1] bg-[var(--surface-warm)] text-[#1F6FD1] hover:bg-[#1F6FD1] hover:text-white'
          } disabled:cursor-default`}
        >
          <Check className="h-5 w-5" strokeWidth={2.8} />
        </button>
      </div>

      {/* Daftar subtugas yang dapat dicentang langsung */}
      {expanded && totalSubtasks > 0 ? (
        <ul className="mt-3 space-y-1.5 border-t border-[var(--border-warm)] pt-3 pl-3">
          {task.subtasks.map((sub) => (
            <li key={sub.id}>
              <button
                type="button"
                onClick={() => onToggleSubtask(task.id, sub.id, !sub.isDone)}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-2 py-1 text-left text-sm transition hover:bg-[var(--surface-warm)]"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    sub.isDone
                      ? 'border-[#3FA34D] bg-[#3FA34D] text-white'
                      : 'border-[var(--border-warm)] bg-[var(--surface-card)]'
                  }`}
                >
                  {sub.isDone ? <Check className="h-3.5 w-3.5" /> : null}
                </span>
                <span
                  className={
                    sub.isDone
                      ? 'line-through text-[var(--text-secondary)]'
                      : 'text-[var(--text-primary)]'
                  }
                >
                  {sub.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {/* Baris aksi cepat */}
      <div className="mt-3 flex flex-wrap items-center justify-end gap-1 border-t border-[var(--border-warm)]/60 pt-2 pl-3">
        {!isDone ? (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onSnooze(task)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold text-[var(--text-secondary)] transition active:scale-95 hover:bg-[var(--surface-warm)] hover:text-[var(--text-primary)]"
          >
            <AlarmClock className="h-4 w-4" />
            <span>Tunda +1 hari</span>
          </button>
        ) : null}

        <button
          type="button"
          disabled={isBusy}
          onClick={() => onEdit(task)}
          aria-label={`Ubah tugas ${task.title}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold text-[var(--text-secondary)] transition active:scale-95 hover:bg-[var(--surface-warm)] hover:text-[var(--text-primary)]"
        >
          <Pencil className="h-4 w-4" />
          <span>Ubah</span>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => onDelete(task)}
          aria-label={`Hapus tugas ${task.title}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold text-[#C82E33] transition active:scale-95 hover:bg-[#FFE2E2]/60 dark:text-[#FF8A8E]"
        >
          <Trash2 className="h-4 w-4" />
          <span>Hapus</span>
        </button>
      </div>
    </article>
  );
}
