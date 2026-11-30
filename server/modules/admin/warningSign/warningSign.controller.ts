import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type {
  ReorderWarningSignsInput,
  WarningSignInput,
  WarningSignsQuery,
} from "./warningSign.validators";
import {
  createWarningSign,
  deleteWarningSign,
  listWarningSigns,
  reorderWarningSigns,
  updateWarningSign,
} from "./warningSign.service";

export async function getWarningSigns(
  req: Request,
  res: Response
): Promise<void> {
  const signs = await listWarningSigns(
    req.query as unknown as WarningSignsQuery
  );
  res.status(200).json(new ApiResponse(200, signs, "Warning signs"));
}

export async function postWarningSign(
  req: Request,
  res: Response
): Promise<void> {
  const sign = await createWarningSign(
    auditActor(req),
    req.body as WarningSignInput
  );
  res.status(201).json(new ApiResponse(201, sign, "Warning sign added"));
}

export async function patchWarningSign(
  req: Request,
  res: Response
): Promise<void> {
  const sign = await updateWarningSign(
    auditActor(req),
    req.params.id as string,
    req.body as WarningSignInput
  );
  res.status(200).json(new ApiResponse(200, sign, "Warning sign saved"));
}

export async function removeWarningSign(
  req: Request,
  res: Response
): Promise<void> {
  await deleteWarningSign(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "Warning sign deleted"));
}

export async function putWarningSignOrder(
  req: Request,
  res: Response
): Promise<void> {
  const signs = await reorderWarningSigns(
    auditActor(req),
    req.body as ReorderWarningSignsInput
  );
  res.status(200).json(new ApiResponse(200, signs, "Warning signs reordered"));
}
