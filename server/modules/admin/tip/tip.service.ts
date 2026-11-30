import type { DailyTip } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import type { AdminTip, TipInput } from "./tip.validators";

const toAdminTip = (row: DailyTip): AdminTip => ({
  id: row.id,
  text: row.text,
  active: row.active,
  position: row.position,
  updatedAt: row.updatedAt.toISOString(),
});

async function findTip(id: string): Promise<AdminTip> {
  const row = await prisma.dailyTip.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "Tip not found");
  return toAdminTip(row);
}

export async function listTips(): Promise<AdminTip[]> {
  const rows = await prisma.dailyTip.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toAdminTip);
}

export async function createTip(
  actor: AuditActor,
  input: TipInput
): Promise<AdminTip> {
  const last = await prisma.dailyTip.aggregate({ _max: { position: true } });
  const row = await prisma.dailyTip.create({
    data: { ...input, position: (last._max.position ?? -1) + 1 },
  });
  const after = toAdminTip(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.tipCreated,
    entityType: "tip",
    entityId: row.id,
    after,
  });
  return after;
}

export async function updateTip(
  actor: AuditActor,
  id: string,
  input: TipInput
): Promise<AdminTip> {
  const before = await findTip(id);
  const after = toAdminTip(
    await prisma.dailyTip.update({ where: { id }, data: input })
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.tipUpdated,
    entityType: "tip",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function deleteTip(actor: AuditActor, id: string): Promise<void> {
  const before = await findTip(id);
  await prisma.dailyTip.delete({ where: { id } });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.tipDeleted,
    entityType: "tip",
    entityId: id,
    before,
  });
}
