import type { Faq } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import type { AdminFaq, FaqInput, ReorderInput } from "./faq.validators";

const toAdminFaq = (row: Faq): AdminFaq => ({
  id: row.id,
  question: row.question,
  answer: row.answer,
  position: row.position,
  updatedAt: row.updatedAt.toISOString(),
});

async function findFaq(id: string): Promise<AdminFaq> {
  const row = await prisma.faq.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "FAQ not found");
  return toAdminFaq(row);
}

export async function listFaqs(): Promise<AdminFaq[]> {
  const rows = await prisma.faq.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toAdminFaq);
}

export async function createFaq(
  actor: AuditActor,
  input: FaqInput
): Promise<AdminFaq> {
  const last = await prisma.faq.aggregate({ _max: { position: true } });
  const row = await prisma.faq.create({
    data: { ...input, position: (last._max.position ?? -1) + 1 },
  });
  const after = toAdminFaq(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.faqCreated,
    entityType: "faq",
    entityId: row.id,
    after,
  });
  return after;
}

export async function updateFaq(
  actor: AuditActor,
  id: string,
  input: FaqInput
): Promise<AdminFaq> {
  const before = await findFaq(id);
  const after = toAdminFaq(
    await prisma.faq.update({ where: { id }, data: input })
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.faqUpdated,
    entityType: "faq",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function deleteFaq(actor: AuditActor, id: string): Promise<void> {
  const before = await findFaq(id);
  await prisma.faq.delete({ where: { id } });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.faqDeleted,
    entityType: "faq",
    entityId: id,
    before,
  });
}

export async function reorderFaqs(
  actor: AuditActor,
  input: ReorderInput
): Promise<AdminFaq[]> {
  const known = await prisma.faq.count({ where: { id: { in: input.ids } } });
  if (known !== input.ids.length)
    throw new ApiError(422, "Unknown FAQ in the new order");
  await prisma.$transaction(
    input.ids.map((id, position) =>
      prisma.faq.update({ where: { id }, data: { position } })
    )
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.faqsReordered,
    entityType: "faq",
    metadata: { ids: input.ids },
  });
  return listFaqs();
}
