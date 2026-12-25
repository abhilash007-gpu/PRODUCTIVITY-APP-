export const DEFAULT_TODAY = '2026-12-25';

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(key: string, delta: number): string {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + delta);
  return formatDateKey(dt);
}

export function getWeekStartSunday(key: string): string {
  const dt = parseDateKey(key);
  const day = dt.getDay(); // 0 = Sun
  dt.setDate(dt.getDate() - day);
  return formatDateKey(dt);
}

export function formatColumnDate(key: string): {
  weekday: string;
  monthDay: string;
  dayNumber: string;
  monthYear: string;
} {
  const dt = parseDateKey(key);
  return {
    weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }),
    monthDay: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    dayNumber: String(dt.getDate()),
    monthYear: dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  };
}

export function formatDurationBadge(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function formatHoursMinutes(totalSeconds: number): string {
  const mins = Math.max(0, Math.floor(totalSeconds / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

export function formatClockMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function parseTimeOfDayToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(':');
  return (Number(hStr) || 0) * 60 + (Number(mStr) || 0);
}

export function formatMinutesTo12Hour(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatHourHeader(hour24: number): string {
  if (hour24 === 0) return '12AM';
  if (hour24 === 12) return '12PM';
  if (hour24 > 12) return `${hour24 - 12}PM`;
  return `${hour24}AM`;
}
