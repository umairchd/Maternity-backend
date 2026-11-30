import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type { TipInput } from "./tip.validators";
import { createTip, deleteTip, listTips, updateTip } from "./tip.service";

export async function getTips(_req: Request, res: Response): Promise<void> {
  res.status(200).json(new ApiResponse(200, await listTips(), "Tips"));
}

export async function postTip(req: Request, res: Response): Promise<void> {
  const tip = await createTip(auditActor(req), req.body as TipInput);
  res.status(201).json(new ApiResponse(201, tip, "Tip added"));
}

export async function patchTip(req: Request, res: Response): Promise<void> {
  const tip = await updateTip(
    auditActor(req),
    req.params.id as string,
    req.body as TipInput
  );
  res.status(200).json(new ApiResponse(200, tip, "Tip saved"));
}

export async function removeTip(req: Request, res: Response): Promise<void> {
  await deleteTip(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "Tip deleted"));
}
