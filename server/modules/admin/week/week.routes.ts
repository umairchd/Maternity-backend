import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateParams } from "../../../middlewares/validator";
import { publishWeekSchema, weekParamSchema } from "./week.validators";
import { getWeekContent, getWeeks, putWeek } from "./week.controller";

const router = Router();
const byWeek = validateParams(weekParamSchema);

router.get("/weeks", asyncHandler(getWeeks));
router.get("/weeks/:week", byWeek, asyncHandler(getWeekContent));
router.put(
  "/weeks/:week",
  byWeek,
  validateBody(publishWeekSchema),
  asyncHandler(putWeek)
);

export default router;
