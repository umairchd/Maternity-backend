import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateQuery } from "../../../middlewares/validator";
import {
  listMembersQuerySchema,
  updateMemberStatusSchema,
} from "./member.validators";
import {
  getMember,
  getMembers,
  patchMemberStatus,
  removeMember,
} from "./member.controller";

const router = Router();

router.get(
  "/members",
  validateQuery(listMembersQuerySchema),
  asyncHandler(getMembers)
);
router.get("/members/:id", asyncHandler(getMember));
router.patch(
  "/members/:id/status",
  validateBody(updateMemberStatusSchema),
  asyncHandler(patchMemberStatus)
);
router.delete("/members/:id", asyncHandler(removeMember));

export default router;
