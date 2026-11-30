import { z } from "zod";
import { ANNOUNCEMENT_STATUSES } from "../constants";
import { pageQuerySchema, requiredText } from "./common";

export const ANNOUNCEMENT_TITLE_MAX = 65;
export const ANNOUNCEMENT_MESSAGE_MAX = 240;

export const createAnnouncementSchema = z.object({
  title: requiredText("Title", ANNOUNCEMENT_TITLE_MAX),
  message: requiredText("Message", ANNOUNCEMENT_MESSAGE_MAX),
});
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

export const announcementSchema = z.object({
  id: z.string(),
  title: z.string(),
  message: z.string(),
  status: z.enum(ANNOUNCEMENT_STATUSES),
  recipients: z.number().int(),
  delivered: z.number().int(),
  failed: z.number().int(),
  sentBy: z.string().nullable(),
  createdAt: z.string(),
  sentAt: z.string().nullable(),
});
export type Announcement = z.infer<typeof announcementSchema>;

export const announcementAudienceSchema = z.object({
  members: z.number().int(),
  devices: z.number().int(),
  pushConfigured: z.boolean(),
});
export type AnnouncementAudience = z.infer<typeof announcementAudienceSchema>;

export const listAnnouncementsQuerySchema = pageQuerySchema;
export type ListAnnouncementsQuery = z.infer<
  typeof listAnnouncementsQuerySchema
>;
