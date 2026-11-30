import { v2 as cloudinary } from "cloudinary";
import { appConfig } from "./app.config";

const ROOT_FOLDER = "maternity";
const UPLOAD_TIMEOUT_MS = 30_000;
const ALLOWED_FORMATS = ["jpg", "png", "webp", "gif", "heic", "heif"];

cloudinary.config({
  cloud_name: appConfig.cloudinary.cloudName,
  api_key: appConfig.cloudinary.apiKey,
  api_secret: appConfig.cloudinary.apiSecret,
  secure: true,
});

export async function uploadToCloudinary(
  file: Express.Multer.File,
  folder: string,
  name: string
): Promise<string> {
  const dataUri = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    public_id: `${ROOT_FOLDER}/${folder}/${name}`,
    resource_type: "image",
    allowed_formats: ALLOWED_FORMATS,
    overwrite: false,
    timeout: UPLOAD_TIMEOUT_MS,
  });
  return result.secure_url;
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
}

export function cloudinaryPublicId(url: string): string | null {
  if (!appConfig.cloudinary.enabled) return null;
  const base = `https://res.cloudinary.com/${appConfig.cloudinary.cloudName}/image/upload/`;
  if (!url.startsWith(base)) return null;
  const path = url.slice(base.length).replace(/^v\d+\//, "");
  if (!path.startsWith(`${ROOT_FOLDER}/`)) return null;
  return path.replace(/\.[a-z0-9]+$/i, "");
}

export interface CloudinaryFailure {
  message: string;
  httpCode: number | null;
}

export function toCloudinaryFailure(err: unknown): CloudinaryFailure {
  const raw = (err as { error?: unknown } | null)?.error ?? err;
  const details = (raw ?? {}) as { message?: unknown; http_code?: unknown };
  return {
    message:
      typeof details.message === "string" ? details.message : String(raw),
    httpCode: typeof details.http_code === "number" ? details.http_code : null,
  };
}
