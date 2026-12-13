'use client';

import { useMemo } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Task } from '@/lib/types';

interface MonthlyCalendarGridProps {
  currentMonth: Date;
  selectedDate: Date;
  tasks: Task[];
  onMonthChange: (nextMonth: Date) => void;
  onSelectDate: (date: Date) => void;
  compact?: boolean;
}

const WEEKDAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function MonthlyCalendarGrid({
  currentMonth,
  selectedDate,
  tasks,
  onMonthChange,
  onSelectDate,
  compact = false,
}: MonthlyCalendarGridProps) {
  const today = useMemo(() => new Date(), []);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [currentMonth]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      const key = format(new Date(task.dueAt), 'yyyy-MM-dd');
      const existing = map.get(key) ?? [];
      existing.push(task);
      map.set(key, existing);
    }
    return map;
  }, [tasks]);

  return (
    <section className="rounded-[24px] border border-[var(--border-warm)] bg-[var(--surface-card)] p-4 ingatin-shadow">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold capitalize text-[var(--text-primary)]">
          {format(currentMonth, 'MMMM yyyy', { locale: idLocale })}
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMonthChange(subMonths(currentMonth, 1))}
            aria-label="Bulan sebelumnya"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface-warm)] text-[var(--text-primary)] transition active:scale-95 hover:bg-[var(--pastel-peach)]/60"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              onMonthChange(now);
              onSelectDate(now);
            }}
            className="min-h-[44px] rounded-full border border-[var(--border-warm)] bg-[var(--surface-warm)] px-3 text-xs font-extrabold text-[var(--text-primary)] transition active:scale-95 hover:bg-[var(--pastel-peach)]/60"
          >
            Hari ini
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(addMonths(currentMonth, 1))}
            aria-label="Bulan berikutnya"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface-warm)] text-[var(--text-primary)] transition active:scale-95 hover:bg-[var(--pastel-peach)]/60"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_LABELS.map((dayName) => (
          <div
            key={dayName}
            className="py-1 text-[11px] font-extrabold uppercase text-[var(--text-secondary)]"
          >
            {dayName}
          </div>
        ))}

        {calendarDays.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const dayTasks = tasksByDay.get(key) ?? [];
          const inMonth = isSameMonth(day, currentMonth);
          const isToday = isSameDay(day, today);
          const isSelected = isSameDay(day, selectedDate);
          const dots = dayTasks.slice(0, 3);
          const extraCount = dayTasks.length - dots.length;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDate(day)}
              aria-label={`Tanggal ${format(day, 'd MMMM yyyy', { locale: idLocale })}, ${dayTasks.length} tugas`}
              className={`flex flex-col items-center justify-between rounded-2xl border p-1 transition active:scale-95 ${
                compact ? 'min-h-[44px]' : 'min-h-[54px] sm:min-h-[62px]'
              } ${
                isSelected
                  ? 'border-[#1F6FD1] bg-[#1F6FD1] text-white'
                  : isToday
                    ? 'border-[#F5A524] bg-[var(--pastel-peach)]/60 text-[var(--text-primary)]'
                    : inMonth
                      ? 'border-transparent bg-[var(--surface-warm)]/60 text-[var(--text-primary)] hover:border-[var(--border-warm)]'
                      : 'border-transparent text-[var(--text-secondary)]/45'
              }`}
            >
              <span className="text-xs font-extrabold">{format(day, 'd')}</span>

              <div className="mt-0.5 flex items-center justify-center gap-0.5">
                {dots.map((task) => (
                  <span
                    key={task.id}
                    style={{
                      backgroundColor: isSelected
                        ? '#FFFFFF'
                        : (task.category?.color ?? '#1F6FD1'),
                    }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                ))}
                {extraCount > 0 ? (
                  <span
                    className={`text-[9px] font-extrabold ${
                      isSelected ? 'text-white' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    +{extraCount}
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
