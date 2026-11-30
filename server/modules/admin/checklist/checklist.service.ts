import type { ChecklistTemplate } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { toChecklist } from "../../shared/content/content.mappers";
import { slugify } from "../../../../shared/utils/slug";
import type { ChecklistGroup } from "../../../../shared/validators/content";
import type { AdminChecklist, ChecklistInput } from "./checklist.validators";

const toAdminChecklist = (row: ChecklistTemplate): AdminChecklist => ({
  ...toChecklist(row),
  published: row.published,
  position: row.position,
  updatedAt: row.updatedAt.toISOString(),
});

function withItemIds(
  checklistId: string,
  groups: ChecklistInput["groups"]
): ChecklistGroup[] {
  const used = new Set(
    groups.flatMap((group) =>
      group.items.map((item) => item.id).filter(Boolean)
    )
  );
  return groups.map((group) => ({
    title: group.title,
    items: group.items.map((item) => {
      if (item.id) return { id: item.id, label: item.label };
      const base = `${checklistId}.${slugify(group.title)}.${slugify(item.label)}`;
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      used.add(id);
      return { id, label: item.label };
    }),
  }));
}

async function uniqueChecklistId(title: string): Promise<string> {
  const base = slugify(title) || "checklist";
  let candidate = base;
  for (
    let n = 2;
    await prisma.checklistTemplate.findUnique({ where: { id: candidate } });
    n++
  ) {
    candidate = `${base}-${n}`;
  }
  return candidate;
}

export async function listChecklists(): Promise<AdminChecklist[]> {
  const rows = await prisma.checklistTemplate.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toAdminChecklist);
}

export async function getChecklist(id: string): Promise<AdminChecklist> {
  const row = await prisma.checklistTemplate.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "Checklist not found");
  return toAdminChecklist(row);
}

export async function createChecklist(
  actor: AuditActor,
  input: ChecklistInput
): Promise<AdminChecklist> {
  const id = await uniqueChecklistId(input.title);
  const last = await prisma.checklistTemplate.aggregate({
    _max: { position: true },
  });
  const row = await prisma.checklistTemplate.create({
    data: {
      id,
      title: input.title,
      description: input.description,
      icon: input.icon,
      published: input.published,
      groups: withItemIds(id, input.groups),
      position: (last._max.position ?? -1) + 1,
    },
  });
  const after = toAdminChecklist(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.checklistCreated,
    entityType: "checklist",
    entityId: id,
    after,
  });
  return after;
}

export async function updateChecklist(
  actor: AuditActor,
  id: string,
  input: ChecklistInput
): Promise<AdminChecklist> {
  const before = await getChecklist(id);
  const row = await prisma.checklistTemplate.update({
    where: { id },
    data: {
      title: input.title,
      description: input.description,
      icon: input.icon,
      published: input.published,
      groups: withItemIds(id, input.groups),
    },
  });
  const after = toAdminChecklist(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.checklistUpdated,
    entityType: "checklist",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function deleteChecklist(
  actor: AuditActor,
  id: string
): Promise<void> {
  const before = await getChecklist(id);
  await prisma.checklistTemplate.delete({ where: { id } });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.checklistDeleted,
    entityType: "checklist",
    entityId: id,
    before,
  });
}
