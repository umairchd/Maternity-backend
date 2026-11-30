import { toISODateUTC } from "../../shared/utils/dates";

export function toDbDate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function fromDbDate(date: Date): string {
  return toISODateUTC(date);
}

export function fromDbDateOrNull(date: Date | null): string | null {
  return date ? fromDbDate(date) : null;
}

export function isoOrNull(date: Date | null): string | null {
  return date ? date.toISOString() : null;
}
