import { format, isSameDay, addDays } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import type { RepeatRule, Task, TaskPriority } from './types';

export function formatIndonesianFullDate(date: Date): string {
  return format(date, 'EEEE, d MMMM yyyy', { locale: idLocale });
}

export function formatTimeHHMM(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return format(date, 'HH:mm', { locale: idLocale });
}

export function formatShortDateTime(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return format(date, 'd MMM, HH:mm', { locale: idLocale });
}

export function toLocalDateInputValue(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

export function formatCountdownHMS(targetIso: string, nowMs: number): {
  text: string;
  isOverdue: boolean;
} {
  const diffMs = new Date(targetIso).getTime() - nowMs;
  const isOverdue = diffMs < 0;
  const absSeconds = Math.floor(Math.abs(diffMs) / 1000);
  const hours = Math.floor(absSeconds / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = absSeconds % 60;

  const hh = String(Math.min(hours, 999)).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return {
    text: `${hh}:${mm}:${ss}`,
    isOverdue,
  };
}

export interface TaskStatusBadge {
  label: string;
  tone: 'done' | 'overdue' | 'today' | 'tomorrow' | 'upcoming';
}

export function getTaskStatusBadge(
  task: Pick<Task, 'status' | 'dueAt'>,
  now: Date = new Date(),
): TaskStatusBadge {
  if (task.status === 'done') {
    return { label: 'Selesai', tone: 'done' };
  }
  const due = new Date(task.dueAt);
  if (due.getTime() < now.getTime()) {
    return { label: 'Terlambat', tone: 'overdue' };
  }
  if (isSameDay(due, now)) {
    return { label: 'Hari ini', tone: 'today' };
  }
  if (isSameDay(due, addDays(now, 1))) {
    return { label: 'Besok', tone: 'tomorrow' };
  }
  return {
    label: format(due, 'd MMM', { locale: idLocale }),
    tone: 'upcoming',
  };
}

export function getPriorityLabel(priority: TaskPriority): string {
  switch (priority) {
    case 'high':
      return 'Tinggi';
    case 'medium':
      return 'Sedang';
    case 'low':
      return 'Rendah';
  }
}

export function getRepeatRuleLabel(rule: RepeatRule): string {
  switch (rule) {
    case 'none':
      return 'Sekali saja';
    case 'daily':
      return 'Setiap hari';
    case 'weekdays':
      return 'Hari kerja (Sen–Jum)';
    case 'weekly':
      return 'Mingguan';
    case 'monthly':
      return 'Bulanan';
  }
}
