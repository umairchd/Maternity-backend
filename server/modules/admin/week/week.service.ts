import type { PregnancyWeek } from "@prisma/client";
import { prisma } from "../../../db";
import { isoOrNull } from "../../../utils/dbDate";
import { deleteStoredFile } from "../../../utils/storage";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { toWeekContent } from "../../shared/content/content.mappers";
import {
  FIRST_WEEK,
  LAST_WEEK,
  type PublishStatus,
} from "../../../../shared/constants";
import type {
  AdminWeek,
  AdminWeekSummary,
  PublishWeekInput,
} from "./week.validators";

const ALL_WEEKS = Array.from(
  { length: LAST_WEEK - FIRST_WEEK + 1 },
  (_, index) => FIRST_WEEK + index
);

const toAdminWeek = (row: PregnancyWeek): AdminWeek => ({
  ...toWeekContent(row),
  status: row.status as PublishStatus,
  publishedAt: isoOrNull(row.publishedAt),
  updatedAt: row.updatedAt.toISOString(),
});

async function ensureWeeks(): Promise<void> {
  await prisma.pregnancyWeek.createMany({
    data: ALL_WEEKS.map((week) => ({ week })),
    skipDuplicates: true,
  });
}

export async function listWeeks(): Promise<AdminWeekSummary[]> {
  await ensureWeeks();
  const rows = await prisma.pregnancyWeek.findMany({
    orderBy: { week: "asc" },
  });
  return rows.map((row) => ({
    week: row.week,
    size: row.size,
    status: row.status as PublishStatus,
    publishedAt: isoOrNull(row.publishedAt),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getWeek(week: number): Promise<AdminWeek> {
  const row = await prisma.pregnancyWeek.upsert({
    where: { week },
    create: { week },
    update: {},
  });
  return toAdminWeek(row);
}

export async function publishWeek(
  actor: AuditActor,
  week: number,
  input: PublishWeekInput
): Promise<AdminWeek> {
  const before = await getWeek(week);
  const row = await prisma.pregnancyWeek.update({
    where: { week },
    data: { ...input, status: "published", publishedAt: new Date() },
  });
  if (before.imageUrl && before.imageUrl !== input.imageUrl) {
    await deleteStoredFile(before.imageUrl);
  }
  const after = toAdminWeek(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.weekPublished,
    entityType: "pregnancy_week",
    entityId: String(week),
    before,
    after,
  });
  return after;
}
