import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { requireFile } from "../../../utils/storage";
import type { UploadQuery } from "./upload.validators";
import { storeContentImage } from "./upload.service";

export async function postUpload(req: Request, res: Response): Promise<void> {
  const url = await storeContentImage(
    requireFile(req.file),
    (req.query as unknown as UploadQuery).folder,
    req
  );
  res.status(201).json(new ApiResponse(201, { url }, "Image uploaded"));
}
