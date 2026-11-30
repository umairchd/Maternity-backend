import type { LegalDocument } from "@prisma/client";
import { prisma } from "../../../db";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import {
  SUPPORT_SETTING_KEY,
  getSupportContact,
} from "../../shared/content/content.service";
import { LEGAL_DOC_IDS, type LegalDocId } from "../../../../shared/constants";
import type { SupportContact } from "../../../../shared/validators/content";
import type {
  AdminLegalDoc,
  AdminSettings,
  UpdateLegalDocInput,
  UpdateSupportInput,
} from "./settings.validators";

const DEFAULT_TITLES: Record<LegalDocId, string> = {
  terms: "Terms of Use",
  privacy: "Privacy Policy",
  disclaimer: "Medical disclaimer",
};

const toAdminLegalDoc = (row: LegalDocument): AdminLegalDoc => ({
  id: row.id as LegalDocId,
  title: row.title,
  body: row.body,
  updatedAt: row.updatedAt.toISOString(),
});

export async function getSettings(): Promise<AdminSettings> {
  await prisma.legalDocument.createMany({
    data: LEGAL_DOC_IDS.map((id) => ({ id, title: DEFAULT_TITLES[id] })),
    skipDuplicates: true,
  });
  const [docs, support] = await Promise.all([
    prisma.legalDocument.findMany(),
    getSupportContact(),
  ]);
  const order = (id: string) => LEGAL_DOC_IDS.indexOf(id as LegalDocId);
  return {
    legal: docs.sort((a, b) => order(a.id) - order(b.id)).map(toAdminLegalDoc),
    support,
  };
}

export async function updateLegalDoc(
  actor: AuditActor,
  id: LegalDocId,
  input: UpdateLegalDocInput
): Promise<AdminLegalDoc> {
  const before = await prisma.legalDocument.findUnique({ where: { id } });
  const row = await prisma.legalDocument.upsert({
    where: { id },
    create: { id, ...input },
    update: input,
  });
  const after = toAdminLegalDoc(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.legalDocUpdated,
    entityType: "legal_document",
    entityId: id,
    before: before ? toAdminLegalDoc(before) : null,
    after,
  });
  return after;
}

export async function updateSupportContact(
  actor: AuditActor,
  input: UpdateSupportInput
): Promise<SupportContact> {
  const before = await getSupportContact();
  await prisma.appSetting.upsert({
    where: { key: SUPPORT_SETTING_KEY },
    create: { key: SUPPORT_SETTING_KEY, value: input },
    update: { value: input },
  });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.supportContactUpdated,
    entityType: "app_setting",
    entityId: SUPPORT_SETTING_KEY,
    before,
    after: input,
  });
  return input;
}
