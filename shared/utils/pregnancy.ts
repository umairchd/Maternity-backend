import { LAST_WEEK, type MemberStage } from "../constants";
import { addDays, diffInDays } from "./dates";

export const PREGNANCY_DAYS = 280;
export const TERM_WEEKS = 40;

export type Trimester = 1 | 2 | 3;

export interface PregnancyProgress {
  daysPregnant: number;
  weeks: number;
  days: number;
  week: number;
  trimester: Trimester;
  weeksRemaining: number;
  daysUntilDue: number;
  isOverdue: boolean;
}

export interface BabyAge {
  unit: "days" | "weeks" | "months";
  count: number;
}

export const trimesterOf = (week: number): Trimester =>
  week < 14 ? 1 : week < 28 ? 2 : 3;

export const lmpFromDueDate = (dueDate: string): string =>
  addDays(dueDate, -PREGNANCY_DAYS);

export function dueDateRange(today: string): { min: string; max: string } {
  return {
    min: addDays(today, PREGNANCY_DAYS - LAST_WEEK * 7),
    max: addDays(today, PREGNANCY_DAYS),
  };
}

export function getPregnancyProgress(
  dueDate: string,
  today: string
): PregnancyProgress {
  const daysPregnant = Math.max(0, diffInDays(lmpFromDueDate(dueDate), today));
  const weeks = Math.floor(daysPregnant / 7);
  const week = Math.min(LAST_WEEK, Math.max(1, weeks));
  const daysUntilDue = diffInDays(today, dueDate);
  return {
    daysPregnant,
    weeks,
    days: daysPregnant % 7,
    week,
    trimester: trimesterOf(week),
    weeksRemaining: Math.max(0, TERM_WEEKS - weeks),
    daysUntilDue: Math.max(0, daysUntilDue),
    isOverdue: daysUntilDue < 0,
  };
}

export function babyAge(birthDate: string, today: string): BabyAge {
  const days = Math.max(0, diffInDays(birthDate, today));
  if (days < 14) return { unit: "days", count: days };
  if (days < 91) return { unit: "weeks", count: Math.floor(days / 7) };
  const [by, bm, bd] = birthDate.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  const months =
    ((ty ?? 0) - (by ?? 0)) * 12 +
    (tm ?? 0) -
    (bm ?? 0) -
    ((td ?? 0) < (bd ?? 0) ? 1 : 0);
  return { unit: "months", count: months };
}

export interface StageInput {
  dueDate: string | null;
  babyBirthDate: string | null;
}

export function memberStage({
  dueDate,
  babyBirthDate,
}: StageInput): MemberStage {
  if (babyBirthDate) return "postpartum";
  if (dueDate) return "pregnancy";
  return "setup";
}

export type StageSummary =
  | { stage: "setup" }
  | { stage: "pregnancy"; week: number }
  | { stage: "postpartum"; age: BabyAge };

export function stageSummary(input: StageInput, today: string): StageSummary {
  if (input.babyBirthDate) {
    return { stage: "postpartum", age: babyAge(input.babyBirthDate, today) };
  }
  if (input.dueDate) {
    return {
      stage: "pregnancy",
      week: getPregnancyProgress(input.dueDate, today).week,
    };
  }
  return { stage: "setup" };
}
