import type { Announcement as AnnouncementRow } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import { isoOrNull } from "../../../utils/dbDate";
import {
  pageArgs,
  paginationMeta,
  type Paginated,
} from "../../../utils/pagination";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { OUTBOX_TOPICS } from "../../shared/outbox/outbox.handlers";
import {
  drainOutboxSoon,
  enqueueOutbox,
} from "../../shared/outbox/outbox.service";
import {
  isPushAvailable,
  isPushConfigured,
} from "../../shared/push/push.service";
import type { AnnouncementStatus } from "../../../../shared/constants";
import type {
  Announcement,
  AnnouncementAudience,
  CreateAnnouncementInput,
  ListAnnouncementsQuery,
} from "./announcement.validators";

type Row = AnnouncementRow & {
  sentBy: { name: string | null; email: string } | null;
};

const toAnnouncement = (row: Row): Announcement => ({
  id: row.id,
  title: row.title,
  message: row.message,
  status: row.status as AnnouncementStatus,
  recipients: row.recipients,
  delivered: row.delivered,
  failed: row.failed,
  sentBy: row.sentBy ? (row.sentBy.name ?? row.sentBy.email) : null,
  createdAt: row.createdAt.toISOString(),
  sentAt: isoOrNull(row.sentAt),
});

const withSender = { sentBy: { select: { name: true, email: true } } } as const;

const reachableDevices = {
  announcements: true,
  user: { status: "active", role: "member" },
} as const;

export async function listAnnouncements(
  query: ListAnnouncementsQuery
): Promise<Paginated<Announcement>> {
  const [rows, total] = await Promise.all([
    prisma.announcement.findMany({
      include: withSender,
      orderBy: { createdAt: "desc" },
      ...pageArgs(query),
    }),
    prisma.announcement.count(),
  ]);
  return {
    items: rows.map(toAnnouncement),
    pagination: paginationMeta(query, total),
  };
}

export async function getAnnouncementAudience(): Promise<AnnouncementAudience> {
  const [devices, members] = await Promise.all([
    prisma.device.count({ where: reachableDevices }),
    prisma.user.count({
      where: {
        role: "member",
        status: "active",
        devices: { some: { announcements: true } },
      },
    }),
  ]);
  return { devices, members, pushConfigured: isPushConfigured() };
}

export async function sendAnnouncement(
  actor: AuditActor,
  input: CreateAnnouncementInput
): Promise<Announcement> {
  if (!isPushAvailable()) {
    throw new ApiError(
      503,
      "Push notifications aren't set up on this server yet. Add the Firebase credentials."
    );
  }
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.announcement.create({
      data: {
        title: input.title,
        message: input.message,
        sentById: actor.id,
        recipients: await tx.device.count({ where: reachableDevices }),
      },
      include: withSender,
    });
    await enqueueOutbox(tx, OUTBOX_TOPICS.announcementSend, {
      announcementId: created.id,
    });
    return created;
  });
  drainOutboxSoon();
  const announcement = toAnnouncement(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.announcementSent,
    entityType: "announcement",
    entityId: row.id,
    after: {
      title: row.title,
      message: row.message,
      recipients: row.recipients,
    },
  });
  return announcement;
}
