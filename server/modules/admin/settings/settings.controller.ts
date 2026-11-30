import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type { LegalDocId } from "../../../../shared/constants";
import type {
  UpdateLegalDocInput,
  UpdateSupportInput,
} from "./settings.validators";
import {
  getSettings,
  updateLegalDoc,
  updateSupportContact,
} from "./settings.service";

export async function getAppSettings(
  _req: Request,
  res: Response
): Promise<void> {
  res.status(200).json(new ApiResponse(200, await getSettings(), "Settings"));
}

export async function putLegalDoc(req: Request, res: Response): Promise<void> {
  const doc = await updateLegalDoc(
    auditActor(req),
    (req.params as { id: LegalDocId }).id,
    req.body as UpdateLegalDocInput
  );
  res.status(200).json(new ApiResponse(200, doc, `${doc.title} saved`));
}

export async function putSupport(req: Request, res: Response): Promise<void> {
  const support = await updateSupportContact(
    auditActor(req),
    req.body as UpdateSupportInput
  );
  res.status(200).json(new ApiResponse(200, support, "Support contact saved"));
}
