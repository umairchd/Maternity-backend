import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateQuery } from "../../../middlewares/validator";
import {
  createAnnouncementSchema,
  listAnnouncementsQuerySchema,
} from "./announcement.validators";
import {
  getAnnouncements,
  getAudience,
  postAnnouncement,
} from "./announcement.controller";

const router = Router();

router.get(
  "/announcements",
  validateQuery(listAnnouncementsQuerySchema),
  asyncHandler(getAnnouncements)
);
router.get("/announcements/audience", asyncHandler(getAudience));
router.post(
  "/announcements",
  validateBody(createAnnouncementSchema),
  asyncHandler(postAnnouncement)
);

export default router;
