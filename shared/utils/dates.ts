const DAY_MS = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (value: number) => String(value).padStart(2, "0");

function toUTCms(iso: string): number {
  const match = ISO_DATE.exec(iso);
  if (!match) return Number.NaN;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function isISODate(value: string): boolean {
  const ms = toUTCms(value);
  return !Number.isNaN(ms) && toISODateUTC(new Date(ms)) === value;
}

export function toISODateUTC(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function todayISO(now: Date = new Date()): string {
  return toISODateUTC(now);
}

export function addDays(iso: string, days: number): string {
  return toISODateUTC(new Date(toUTCms(iso) + days * DAY_MS));
}

export function diffInDays(from: string, to: string): number {
  return Math.round((toUTCms(to) - toUTCms(from)) / DAY_MS);
}

export function startOfWeekISO(iso: string): string {
  const weekday = new Date(toUTCms(iso)).getUTCDay();
  return addDays(iso, -((weekday + 6) % 7));
}
