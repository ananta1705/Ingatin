'use client';

import { useMemo, useState } from 'react';
import {
  addDays,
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
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { CustomSelect } from './CustomSelect';

interface CustomDateTimePickerProps {
  id?: string;
  value: string;
  onChange: (nextLocalValue: string) => void;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const HOURS = Array.from({ length: 24 }, (_, i) => {
  const val = String(i).padStart(2, '0');
  return { value: val, label: val };
});
const MINUTES = Array.from({ length: 12 }, (_, i) => {
  const val = String(i * 5).padStart(2, '0');
  return { value: val, label: val };
});
const TIME_CHIPS = ['08:00', '12:00', '17:00', '20:00', '23:59'];

function parseLocalDate(value: string): Date {
  const parsed = value ? new Date(value) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function CustomDateTimePicker({
  id,
  value,
  onChange,
}: CustomDateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const selectedDate = useMemo(() => parseLocalDate(value), [value]);
  const [viewMonth, setViewMonth] = useState<Date>(() => selectedDate);
  const [today] = useState<Date>(() => new Date());

  const hourStr = format(selectedDate, 'HH');
  const minuteStr = format(selectedDate, 'mm');

  const minuteOptions = useMemo(() => {
    if (MINUTES.some((m) => m.value === minuteStr)) return MINUTES;
    return [...MINUTES, { value: minuteStr, label: minuteStr }].sort((a, b) =>
      a.value.localeCompare(b.value),
    );
  }, [minuteStr]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [viewMonth]);

  const emitDateTime = (nextDate: Date) => {
    onChange(format(nextDate, "yyyy-MM-dd'T'HH:mm"));
  };

  const applyDatePart = (day: Date) => {
    const next = new Date(day);
    next.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
    emitDateTime(next);
    setViewMonth(day);
  };

  const applyTimePart = (hh: number, mm: number) => {
    const next = new Date(selectedDate);
    next.setHours(hh, mm, 0, 0);
    emitDateTime(next);
  };

  const displayLabel = format(selectedDate, 'EEE, d MMM yyyy • HH:mm', {
    locale: idLocale,
  });

  return (
    <div className="w-full">
      <button
        id={id}
        type="button"
        aria-expanded={open}
        onClick={() => {
          setViewMonth(selectedDate);
          setOpen((prev) => !prev);
        }}
        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl border px-3.5 text-left text-sm font-semibold transition ${
          open
            ? 'border-[#1F6FD1] bg-[var(--surface-card)] ring-2 ring-[#1F6FD1]/20'
            : 'border-[var(--border-warm)] bg-[var(--surface-warm)] hover:border-[#1F6FD1]/60'
        } text-[var(--text-primary)]`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-[#1F6FD1]" />
          <span className="truncate capitalize">{displayLabel}</span>
        </span>
        <span className="shrink-0 rounded-full bg-[var(--pastel-peach)] px-2.5 py-0.5 text-[11px] font-extrabold text-[#3B2F25]">
          {open ? 'Tutup' : 'Pilih'}
        </span>
      </button>

      {open ? (
        <div className="mt-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-3.5 ingatin-shadow animate-fade-up">
          {/* Pilihan cepat tanggal */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Hari ini', date: today },
              { label: 'Besok', date: addDays(today, 1) },
              { label: '+3 Hari', date: addDays(today, 3) },
              { label: '+1 Minggu', date: addDays(today, 7) },
            ].map((chip) => {
              const active = isSameDay(chip.date, selectedDate);
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => applyDatePart(chip.date)}
                  className={`min-h-[34px] rounded-full px-3 text-xs font-extrabold transition ${
                    active
                      ? 'bg-[#1F6FD1] text-white'
                      : 'bg-[var(--surface-warm)] text-[var(--text-primary)] hover:bg-[var(--pastel-peach)]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          {/* Header bulan */}
          <div className="mt-3 flex items-center justify-between">
            <span className="font-display text-sm font-semibold capitalize text-[var(--text-primary)]">
              {format(viewMonth, 'MMMM yyyy', { locale: idLocale })}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => setViewMonth((m) => subMonths(m, 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface-warm)] hover:bg-[var(--pastel-peach)]/60"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => setViewMonth((m) => addMonths(m, 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface-warm)] hover:bg-[var(--pastel-peach)]/60"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Grid tanggal */}
          <div className="mt-2 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((dayName) => (
              <span
                key={dayName}
                className="py-1 text-[10px] font-extrabold uppercase text-[var(--text-secondary)]"
              >
                {dayName}
              </span>
            ))}

            {calendarDays.map((day) => {
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, today);
              const inMonth = isSameMonth(day, viewMonth);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => applyDatePart(day)}
                  className={`flex h-9 items-center justify-center rounded-xl text-xs font-extrabold transition ${
                    isSelected
                      ? 'bg-[#1F6FD1] text-white'
                      : isToday
                        ? 'border border-[#F5A524] bg-[var(--pastel-peach)]/60 text-[var(--text-primary)]'
                        : inMonth
                          ? 'text-[var(--text-primary)] hover:bg-[var(--surface-warm)]'
                          : 'text-[var(--text-secondary)]/45'
                  }`}
                >
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>

          {/* Pengaturan jam */}
          <div className="mt-3 border-t border-[var(--border-warm)] pt-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--text-secondary)]">
              <Clock className="h-3.5 w-3.5 text-[#1F6FD1]" />
              <span>Jam Deadline</span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {TIME_CHIPS.map((preset) => {
                const [ph, pm] = preset.split(':').map(Number);
                const active = `${hourStr}:${minuteStr}` === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyTimePart(ph, pm)}
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums transition ${
                      active
                        ? 'bg-[#F5A524] text-[#3B2F25]'
                        : 'bg-[var(--surface-warm)] text-[var(--text-primary)] hover:bg-[var(--pastel-peach)]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <CustomSelect
                ariaLabel="Pilih jam deadline"
                inlineMenu
                value={hourStr}
                options={HOURS.map((h) => ({ ...h, label: `Jam ${h.label}` }))}
                onChange={(nextH) =>
                  applyTimePart(Number(nextH), selectedDate.getMinutes())
                }
              />
              <CustomSelect
                ariaLabel="Pilih menit deadline"
                inlineMenu
                value={minuteStr}
                options={minuteOptions.map((m) => ({
                  ...m,
                  label: `Menit ${m.label}`,
                }))}
                onChange={(nextM) =>
                  applyTimePart(selectedDate.getHours(), Number(nextM))
                }
              />
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[38px] rounded-full bg-[#3FA34D] px-4 text-xs font-extrabold text-white transition active:scale-95"
              >
                Terapkan Waktu
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
