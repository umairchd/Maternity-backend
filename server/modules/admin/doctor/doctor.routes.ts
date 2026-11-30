import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateQuery } from "../../../middlewares/validator";
import {
  doctorInputSchema,
  doctorStatusSchema,
  listDoctorsQuerySchema,
} from "./doctor.validators";
import {
  getDoctorDetail,
  getDoctors,
  patchDoctor,
  patchDoctorStatus,
  postDoctor,
} from "./doctor.controller";

const router = Router();

router.get(
  "/doctors",
  validateQuery(listDoctorsQuerySchema),
  asyncHandler(getDoctors)
);
router.post(
  "/doctors",
  validateBody(doctorInputSchema),
  asyncHandler(postDoctor)
);
router.get("/doctors/:id", asyncHandler(getDoctorDetail));
router.patch(
  "/doctors/:id",
  validateBody(doctorInputSchema.partial()),
  asyncHandler(patchDoctor)
);
router.patch(
  "/doctors/:id/status",
  validateBody(doctorStatusSchema),
  asyncHandler(patchDoctorStatus)
);

export default router;
