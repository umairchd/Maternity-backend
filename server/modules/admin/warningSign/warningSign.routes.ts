import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateQuery } from "../../../middlewares/validator";
import {
  reorderWarningSignsSchema,
  warningSignInputSchema,
  warningSignsQuerySchema,
} from "./warningSign.validators";
import {
  getWarningSigns,
  patchWarningSign,
  postWarningSign,
  putWarningSignOrder,
  removeWarningSign,
} from "./warningSign.controller";

const router = Router();

router.get(
  "/warning-signs",
  validateQuery(warningSignsQuerySchema),
  asyncHandler(getWarningSigns)
);
router.post(
  "/warning-signs",
  validateBody(warningSignInputSchema),
  asyncHandler(postWarningSign)
);
router.put(
  "/warning-signs/order",
  validateBody(reorderWarningSignsSchema),
  asyncHandler(putWarningSignOrder)
);
router.patch(
  "/warning-signs/:id",
  validateBody(warningSignInputSchema),
  asyncHandler(patchWarningSign)
);
router.delete("/warning-signs/:id", asyncHandler(removeWarningSign));

export default router;
