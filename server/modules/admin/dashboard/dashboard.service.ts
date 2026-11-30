import { prisma } from "../../../db";
import { fromDbDate, toDbDate } from "../../../utils/dbDate";
import {
  addDays,
  startOfWeekISO,
  todayISO,
} from "../../../../shared/utils/dates";
import { memberSummarySelect, toMemberSummary } from "../member/member.mapper";
import type { Dashboard } from "./dashboard.validators";

const WEEKS_SHOWN = 8;
const NEWEST_SHOWN = 5;
const DAY_MS = 86_400_000;

export async function getDashboard(): Promise<Dashboard> {
  const members = { role: "member" };
  const firstWeek = addDays(startOfWeekISO(todayISO()), -7 * (WEEKS_SHOWN - 1));

  const [total, newThisWeek, pregnancy, postpartum, weekly, newest] =
    await Promise.all([
      prisma.user.count({ where: members }),
      prisma.user.count({
        where: {
          ...members,
          createdAt: { gte: new Date(Date.now() - 7 * DAY_MS) },
        },
      }),
      prisma.user.count({
        where: { ...members, dueDate: { not: null }, baby: { is: null } },
      }),
      prisma.user.count({ where: { ...members, baby: { isNot: null } } }),
      prisma.$queryRaw<{ week: Date; count: number }[]>`
        SELECT date_trunc('week', "createdAt") AS week, count(*)::int AS count
        FROM "User"
        WHERE "role" = 'member' AND "createdAt" >= ${toDbDate(firstWeek)}
        GROUP BY 1`,
      prisma.user.findMany({
        where: members,
        orderBy: { createdAt: "desc" },
        take: NEWEST_SHOWN,
        select: memberSummarySelect,
      }),
    ]);

  const counts = new Map(
    weekly.map((row) => [fromDbDate(row.week), row.count])
  );
  return {
    totals: { members: total, newThisWeek, pregnancy, postpartum },
    signupsByWeek: Array.from({ length: WEEKS_SHOWN }, (_, index) => {
      const weekStart = addDays(firstWeek, index * 7);
      return { weekStart, count: counts.get(weekStart) ?? 0 };
    }),
    newestMembers: newest.map(toMemberSummary),
  };
}
