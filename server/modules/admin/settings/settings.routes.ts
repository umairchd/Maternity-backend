import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateParams } from "../../../middlewares/validator";
import {
  legalDocParamSchema,
  updateLegalDocSchema,
  updateSupportSchema,
} from "./settings.validators";
import { getAppSettings, putLegalDoc, putSupport } from "./settings.controller";

const router = Router();

router.get("/settings", asyncHandler(getAppSettings));
router.put(
  "/settings/legal/:id",
  validateParams(legalDocParamSchema),
  validateBody(updateLegalDocSchema),
  asyncHandler(putLegalDoc)
);
router.put(
  "/settings/support",
  validateBody(updateSupportSchema),
  asyncHandler(putSupport)
);

export default router;
