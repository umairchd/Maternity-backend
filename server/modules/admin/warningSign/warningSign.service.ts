import type { WarningSign } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { toWarningSign } from "../../shared/content/content.mappers";
import type { WarningStage } from "../../../../shared/constants";
import type {
  AdminWarningSign,
  ReorderWarningSignsInput,
  WarningSignInput,
  WarningSignsQuery,
} from "./warningSign.validators";

const toAdmin = (row: WarningSign): AdminWarningSign => ({
  ...toWarningSign(row),
  position: row.position,
});

async function findSign(id: string): Promise<AdminWarningSign> {
  const row = await prisma.warningSign.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "Warning sign not found");
  return toAdmin(row);
}

async function nextPosition(stage: WarningStage): Promise<number> {
  const last = await prisma.warningSign.aggregate({
    where: { stage },
    _max: { position: true },
  });
  return (last._max.position ?? -1) + 1;
}

export async function listWarningSigns(
  query: WarningSignsQuery
): Promise<AdminWarningSign[]> {
  const rows = await prisma.warningSign.findMany({
    where: query.stage ? { stage: query.stage } : {},
    orderBy: [{ stage: "asc" }, { position: "asc" }],
  });
  return rows.map(toAdmin);
}

export async function createWarningSign(
  actor: AuditActor,
  input: WarningSignInput
): Promise<AdminWarningSign> {
  const row = await prisma.warningSign.create({
    data: { ...input, position: await nextPosition(input.stage) },
  });
  const after = toAdmin(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.warningSignCreated,
    entityType: "warning_sign",
    entityId: row.id,
    after,
  });
  return after;
}

export async function updateWarningSign(
  actor: AuditActor,
  id: string,
  input: WarningSignInput
): Promise<AdminWarningSign> {
  const before = await findSign(id);
  const moved = before.stage !== input.stage;
  const row = await prisma.warningSign.update({
    where: { id },
    data: {
      ...input,
      ...(moved ? { position: await nextPosition(input.stage) } : {}),
    },
  });
  const after = toAdmin(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.warningSignUpdated,
    entityType: "warning_sign",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function deleteWarningSign(
  actor: AuditActor,
  id: string
): Promise<void> {
  const before = await findSign(id);
  await prisma.warningSign.delete({ where: { id } });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.warningSignDeleted,
    entityType: "warning_sign",
    entityId: id,
    before,
  });
}

export async function reorderWarningSigns(
  actor: AuditActor,
  input: ReorderWarningSignsInput
): Promise<AdminWarningSign[]> {
  const known = await prisma.warningSign.count({
    where: { id: { in: input.ids }, stage: input.stage },
  });
  if (known !== input.ids.length) {
    throw new ApiError(422, "Unknown warning sign in the new order");
  }
  await prisma.$transaction(
    input.ids.map((id, position) =>
      prisma.warningSign.update({ where: { id }, data: { position } })
    )
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.warningSignsReordered,
    entityType: "warning_sign",
    metadata: { stage: input.stage, ids: input.ids },
  });
  return listWarningSigns({ stage: input.stage });
}
