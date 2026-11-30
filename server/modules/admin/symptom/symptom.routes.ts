import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody } from "../../../middlewares/validator";
import { reorderSchema, symptomInputSchema } from "./symptom.validators";
import {
  getSymptoms,
  patchSymptom,
  postSymptom,
  putSymptomOrder,
  removeSymptom,
} from "./symptom.controller";

const router = Router();

router.get("/symptoms", asyncHandler(getSymptoms));
router.post(
  "/symptoms",
  validateBody(symptomInputSchema),
  asyncHandler(postSymptom)
);
router.put(
  "/symptoms/order",
  validateBody(reorderSchema),
  asyncHandler(putSymptomOrder)
);
router.patch(
  "/symptoms/:id",
  validateBody(symptomInputSchema),
  asyncHandler(patchSymptom)
);
router.delete("/symptoms/:id", asyncHandler(removeSymptom));

export default router;
