import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody } from "../../../middlewares/validator";
import { uploadImage } from "../../../config/multer.config";
import { saveBabySchema, updateProfileSchema } from "./profile.validators";
import {
  getProfile,
  patchProfile,
  postBabyPhoto,
  postPhoto,
  putBaby,
  removeAccount,
  removeBaby,
  removeBabyPhoto,
  removePhoto,
} from "./profile.controller";

const router = Router();

router.get("/", asyncHandler(getProfile));
router.patch(
  "/",
  validateBody(updateProfileSchema),
  asyncHandler(patchProfile)
);
router.delete("/", asyncHandler(removeAccount));
router.post("/photo", uploadImage.single("photo"), asyncHandler(postPhoto));
router.delete("/photo", asyncHandler(removePhoto));
router.put("/baby", validateBody(saveBabySchema), asyncHandler(putBaby));
router.delete("/baby", asyncHandler(removeBaby));
router.post(
  "/baby/photo",
  uploadImage.single("photo"),
  asyncHandler(postBabyPhoto)
);
router.delete("/baby/photo", asyncHandler(removeBabyPhoto));

export default router;
