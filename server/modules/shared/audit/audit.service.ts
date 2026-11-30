import type { Request } from "express";
import { prisma } from "../../../db";
import { logger } from "../../../utils/logger";

export const AUDIT_ACTIONS = {
  memberStatusChanged: "member.status_changed",
  memberDeleted: "member.deleted",
  weekPublished: "week.published",
  categoryCreated: "article_category.created",
  categoryUpdated: "article_category.updated",
  categoryDeleted: "article_category.deleted",
  categoriesReordered: "article_category.reordered",
  articleCreated: "article.created",
  articleUpdated: "article.updated",
  articleStatusChanged: "article.status_changed",
  articleDeleted: "article.deleted",
  faqCreated: "faq.created",
  faqUpdated: "faq.updated",
  faqDeleted: "faq.deleted",
  faqsReordered: "faq.reordered",
  tipCreated: "tip.created",
  tipUpdated: "tip.updated",
  tipDeleted: "tip.deleted",
  checklistCreated: "checklist.created",
  checklistUpdated: "checklist.updated",
  checklistDeleted: "checklist.deleted",
  symptomCreated: "symptom.created",
  symptomUpdated: "symptom.updated",
  symptomDeleted: "symptom.deleted",
  symptomsReordered: "symptom.reordered",
  warningSignCreated: "warning_sign.created",
  warningSignUpdated: "warning_sign.updated",
  warningSignDeleted: "warning_sign.deleted",
  warningSignsReordered: "warning_sign.reordered",
  doctorCreated: "doctor.created",
  doctorUpdated: "doctor.updated",
  doctorStatusChanged: "doctor.status_changed",
  announcementSent: "announcement.sent",
  legalDocUpdated: "legal_document.updated",
  supportContactUpdated: "support_contact.updated",
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];

export interface AuditActor {
  id: string | null;
  email: string | null;
  role: string | null;
  ip: string | null;
  userAgent: string | null;
}

export interface AuditEntry {
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  metadata?: Record<string, unknown>;
}

export function auditActor(req: Request): AuditActor {
  return {
    id: req.user?.id ?? null,
    email: req.user?.email ?? null,
    role: req.user?.role ?? null,
    ip: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

function asJson(value: unknown): object | undefined {
  if (value == null) return undefined;
  return JSON.parse(JSON.stringify(value)) as object;
}

export async function recordAudit(
  actor: AuditActor,
  entry: AuditEntry
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.role,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId ?? null,
        before: asJson(entry.before),
        after: asJson(entry.after),
        metadata: asJson(entry.metadata),
        ip: actor.ip,
        userAgent: actor.userAgent,
      },
    });
  } catch (err) {
    logger.error("Audit write failed", {
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
