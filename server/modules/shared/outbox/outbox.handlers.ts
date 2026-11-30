import { deliverAnnouncement } from "../notify/notify.service";
import { registerOutboxHandler } from "./outbox.service";

export const OUTBOX_TOPICS = {
  announcementSend: "announcement.send",
} as const;

let registered = false;

export function registerOutboxHandlers(): void {
  if (registered) return;
  registered = true;

  registerOutboxHandler(OUTBOX_TOPICS.announcementSend, async (payload) => {
    const announcementId = String(payload.announcementId ?? "");
    if (announcementId) await deliverAnnouncement(announcementId);
  });
}
