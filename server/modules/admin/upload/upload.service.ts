import type { Request } from "express";
import { persistUpload } from "../../../utils/storage";
import type { UploadFolder } from "../../../../shared/constants";

export async function storeContentImage(
  file: Express.Multer.File,
  folder: UploadFolder,
  req: Request
): Promise<string> {
  return persistUpload(file, folder, req);
}
