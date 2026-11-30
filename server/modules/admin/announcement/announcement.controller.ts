import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type {
  CreateAnnouncementInput,
  ListAnnouncementsQuery,
} from "./announcement.validators";
import {
  getAnnouncementAudience,
  listAnnouncements,
  sendAnnouncement,
} from "./announcement.service";

export async function getAnnouncements(
  req: Request,
  res: Response
): Promise<void> {
  const { items, pagination } = await listAnnouncements(
    req.query as unknown as ListAnnouncementsQuery
  );
  res
    .status(200)
    .json(new ApiResponse(200, items, "Announcements", pagination));
}

export async function getAudience(_req: Request, res: Response): Promise<void> {
  res
    .status(200)
    .json(new ApiResponse(200, await getAnnouncementAudience(), "Audience"));
}

export async function postAnnouncement(
  req: Request,
  res: Response
): Promise<void> {
  const announcement = await sendAnnouncement(
    auditActor(req),
    req.body as CreateAnnouncementInput
  );
  res
    .status(202)
    .json(new ApiResponse(202, announcement, "Announcement is being sent"));
}
