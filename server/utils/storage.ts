import crypto from "crypto";
import path from "path";
import fs from "fs/promises";
import type { Request } from "express";
import { appConfig } from "../config/app.config";
import {
  cloudinaryPublicId,
  deleteFromCloudinary,
  toCloudinaryFailure,
  uploadToCloudinary,
} from "../config/cloudinary.config";
import { isServerless } from "../config/platform";
import { uploadDir } from "../config/multer.config";
import { ApiError } from "./ApiError";
import { logger } from "./logger";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/heic": ".heic",
  "image/heif": ".heif",
};

function uniqueName(): string {
  return `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
}

function extensionOf(file: Express.Multer.File): string {
  return (
    EXTENSIONS[file.mimetype] ?? path.extname(file.originalname).toLowerCase()
  );
}

export function requireFile(
  file: Express.Multer.File | undefined
): Express.Multer.File {
  if (!file?.buffer?.length) {
    throw new ApiError(400, "Choose an image to upload");
  }
  return file;
}

async function persistToCloudinary(
  file: Express.Multer.File,
  folder: string
): Promise<string> {
  try {
    return await uploadToCloudinary(file, folder, uniqueName());
  } catch (err) {
    const failure = toCloudinaryFailure(err);
    logger.error("Cloudinary upload failed", {
      error: failure.message,
      httpCode: failure.httpCode,
      folder,
    });
    if (failure.httpCode === 400) {
      throw new ApiError(400, "This file isn't a supported image");
    }
    throw new ApiError(502, "The image couldn't be uploaded. Try again.");
  }
}

export async function persistUpload(
  file: Express.Multer.File,
  folder: string,
  req: Request
): Promise<string> {
  if (appConfig.cloudinary.enabled) return persistToCloudinary(file, folder);
  if (isServerless) {
    throw new ApiError(
      503,
      "Image uploads aren't set up on this server yet. Add the Cloudinary credentials."
    );
  }
  const filename = `${uniqueName()}${extensionOf(file)}`;
  await fs.writeFile(path.join(uploadDir, filename), file.buffer);
  return `${req.protocol}://${req.get("host")}/uploads/${filename}`;
}

async function deleteLocalFile(url: string): Promise<void> {
  const marker = "/uploads/";
  const idx = url.indexOf(marker);
  if (idx === -1) return;
  const filename = path.basename(url.slice(idx + marker.length));
  await fs.unlink(path.join(uploadDir, filename)).catch(() => undefined);
}

export async function deleteStoredFile(url: string | null): Promise<void> {
  if (!url) return;
  try {
    const publicId = cloudinaryPublicId(url);
    if (publicId) {
      await deleteFromCloudinary(publicId);
      return;
    }
    if (!isServerless) await deleteLocalFile(url);
  } catch (err) {
    logger.warn("Failed to delete stored file", {
      url,
      error: toCloudinaryFailure(err).message,
    });
  }
}
