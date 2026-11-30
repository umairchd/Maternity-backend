import multer from "multer";
import type { Request } from "express";
import path from "path";
import fs from "fs";
import { isServerless } from "./platform";
import { ApiError } from "../utils/ApiError";
import { MAX_UPLOAD_BYTES } from "../../shared/constants";

export const uploadDir = path.join(process.cwd(), "uploads");

if (!isServerless && !fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
]);

const imageFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  if (IMAGE_MIME.has(file.mimetype)) {
    cb(null, true);
    return;
  }
  cb(new ApiError(400, "Only JPEG, PNG, WebP, GIF or HEIC images are allowed"));
};

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter: imageFilter,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
});
