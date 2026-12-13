import { RepeatRule } from './task.enums.js';

const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toJakartaShifted(date: Date): Date {
  return new Date(date.getTime() + JAKARTA_OFFSET_MS);
}

export function getJakartaDateString(date: Date): string {
  const shifted = toJakartaShifted(date);
  const year = shifted.getUTCFullYear();
  const month = pad2(shifted.getUTCMonth() + 1);
  const day = pad2(shifted.getUTCDate());
  return `${year}-${month}-${day}`;
}

export function getJakartaDayOfWeek(date: Date): number {
  return toJakartaShifted(date).getUTCDay(); // 0=Sun, 1=Mon ... 6=Sat
}

export function shiftDateString(dateString: string, deltaDays: number): string {
  const [y, m, d] = dateString.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const year = utc.getUTCFullYear();
  const month = pad2(utc.getUTCMonth() + 1);
  const day = pad2(utc.getUTCDate());
  return `${year}-${month}-${day}`;
}

export function getJakartaDayBounds(dateString: string): {
  start: Date;
  end: Date;
} {
  return {
    start: new Date(`${dateString}T00:00:00.000+07:00`),
    end: new Date(`${dateString}T23:59:59.999+07:00`),
  };
}

export function createJakartaDueAt(dateString: string, timeHHMM: string): Date {
  return new Date(`${dateString}T${timeHHMM}:00.000+07:00`);
}

export function computeNextRecurringDueAt(
  currentDueAt: Date,
  repeatRule: RepeatRule,
): Date | null {
  if (repeatRule === RepeatRule.NONE) {
    return null;
  }

  const shifted = toJakartaShifted(currentDueAt);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth();
  const day = shifted.getUTCDate();
  const hours = pad2(shifted.getUTCHours());
  const minutes = pad2(shifted.getUTCMinutes());
  const seconds = pad2(shifted.getUTCSeconds());

  if (repeatRule === RepeatRule.DAILY) {
    const nextDate = shiftDateString(getJakartaDateString(currentDueAt), 1);
    return new Date(`${nextDate}T${hours}:${minutes}:${seconds}.000+07:00`);
  }

  if (repeatRule === RepeatRule.WEEKDAYS) {
    const dow = shifted.getUTCDay();
    const addDays = dow === 5 ? 3 : dow === 6 ? 2 : 1;
    const nextDate = shiftDateString(
      getJakartaDateString(currentDueAt),
      addDays,
    );
    return new Date(`${nextDate}T${hours}:${minutes}:${seconds}.000+07:00`);
  }

  if (repeatRule === RepeatRule.WEEKLY) {
    const nextDate = shiftDateString(getJakartaDateString(currentDueAt), 7);
    return new Date(`${nextDate}T${hours}:${minutes}:${seconds}.000+07:00`);
  }

  // Monthly: pertahankan tanggal di bulan berikutnya, sesuaikan jika melebihi jumlah hari di bulan target
  const targetMonthFirst = new Date(Date.UTC(year, month + 1, 1));
  const targetYear = targetMonthFirst.getUTCFullYear();
  const targetMonth = targetMonthFirst.getUTCMonth();
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);
  const nextDate = `${targetYear}-${pad2(targetMonth + 1)}-${pad2(clampedDay)}`;
  return new Date(`${nextDate}T${hours}:${minutes}:${seconds}.000+07:00`);
}

const SHORT_DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function getJakartaShortDayLabel(dateString: string): string {
  const [y, m, d] = dateString.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return SHORT_DAY_NAMES[dow] ?? '';
}
