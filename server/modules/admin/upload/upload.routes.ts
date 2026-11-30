import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateQuery } from "../../../middlewares/validator";
import { uploadImage } from "../../../config/multer.config";
import { uploadQuerySchema } from "./upload.validators";
import { postUpload } from "./upload.controller";

const router = Router();

router.post(
  "/uploads",
  validateQuery(uploadQuerySchema),
  uploadImage.single("file"),
  asyncHandler(postUpload)
);

export default router;
