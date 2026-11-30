import type { Symptom } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { slugify } from "../../../../shared/utils/slug";
import type {
  AdminSymptom,
  ReorderInput,
  SymptomInput,
} from "./symptom.validators";

const toAdminSymptom = (row: Symptom): AdminSymptom => ({
  id: row.id,
  label: row.label,
  active: row.active,
  position: row.position,
});

async function findSymptom(id: string): Promise<AdminSymptom> {
  const row = await prisma.symptom.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "Symptom not found");
  return toAdminSymptom(row);
}

export async function listSymptoms(): Promise<AdminSymptom[]> {
  const rows = await prisma.symptom.findMany({
    orderBy: [{ position: "asc" }, { label: "asc" }],
  });
  return rows.map(toAdminSymptom);
}

export async function createSymptom(
  actor: AuditActor,
  input: SymptomInput
): Promise<AdminSymptom> {
  const id = slugify(input.label);
  if (!id)
    throw new ApiError(422, "Use letters or numbers in the symptom name");
  if (await prisma.symptom.findUnique({ where: { id } })) {
    throw new ApiError(409, "This symptom is already on the list", [
      { field: "label", message: "This symptom is already on the list" },
    ]);
  }
  const last = await prisma.symptom.aggregate({ _max: { position: true } });
  const row = await prisma.symptom.create({
    data: { id, ...input, position: (last._max.position ?? -1) + 1 },
  });
  const after = toAdminSymptom(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.symptomCreated,
    entityType: "symptom",
    entityId: id,
    after,
  });
  return after;
}

export async function updateSymptom(
  actor: AuditActor,
  id: string,
  input: SymptomInput
): Promise<AdminSymptom> {
  const before = await findSymptom(id);
  const after = toAdminSymptom(
    await prisma.symptom.update({ where: { id }, data: input })
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.symptomUpdated,
    entityType: "symptom",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function deleteSymptom(
  actor: AuditActor,
  id: string
): Promise<void> {
  const before = await findSymptom(id);
  await prisma.symptom.delete({ where: { id } });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.symptomDeleted,
    entityType: "symptom",
    entityId: id,
    before,
  });
}

export async function reorderSymptoms(
  actor: AuditActor,
  input: ReorderInput
): Promise<AdminSymptom[]> {
  const known = await prisma.symptom.count({
    where: { id: { in: input.ids } },
  });
  if (known !== input.ids.length)
    throw new ApiError(422, "Unknown symptom in the new order");
  await prisma.$transaction(
    input.ids.map((id, position) =>
      prisma.symptom.update({ where: { id }, data: { position } })
    )
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.symptomsReordered,
    entityType: "symptom",
    metadata: { ids: input.ids },
  });
  return listSymptoms();
}
