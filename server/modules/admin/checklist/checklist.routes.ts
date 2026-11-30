import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody } from "../../../middlewares/validator";
import { checklistInputSchema } from "./checklist.validators";
import {
  getChecklistDetail,
  getChecklists,
  patchChecklist,
  postChecklist,
  removeChecklist,
} from "./checklist.controller";

const router = Router();

router.get("/checklists", asyncHandler(getChecklists));
router.post(
  "/checklists",
  validateBody(checklistInputSchema),
  asyncHandler(postChecklist)
);
router.get("/checklists/:id", asyncHandler(getChecklistDetail));
router.patch(
  "/checklists/:id",
  validateBody(checklistInputSchema),
  asyncHandler(patchChecklist)
);
router.delete("/checklists/:id", asyncHandler(removeChecklist));

export default router;
