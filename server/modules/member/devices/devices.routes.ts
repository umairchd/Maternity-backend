import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody } from "../../../middlewares/validator";
import { registerDeviceSchema } from "./devices.validators";
import { putDevice, removeDevice } from "./devices.controller";

const router = Router();

router.put(
  "/devices",
  validateBody(registerDeviceSchema),
  asyncHandler(putDevice)
);
router.delete("/devices/:token", asyncHandler(removeDevice));

export default router;
