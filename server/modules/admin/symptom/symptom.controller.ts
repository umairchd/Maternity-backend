import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type { ReorderInput, SymptomInput } from "./symptom.validators";
import {
  createSymptom,
  deleteSymptom,
  listSymptoms,
  reorderSymptoms,
  updateSymptom,
} from "./symptom.service";

export async function getSymptoms(_req: Request, res: Response): Promise<void> {
  res.status(200).json(new ApiResponse(200, await listSymptoms(), "Symptoms"));
}

export async function postSymptom(req: Request, res: Response): Promise<void> {
  const symptom = await createSymptom(
    auditActor(req),
    req.body as SymptomInput
  );
  res.status(201).json(new ApiResponse(201, symptom, "Symptom added"));
}

export async function patchSymptom(req: Request, res: Response): Promise<void> {
  const symptom = await updateSymptom(
    auditActor(req),
    req.params.id as string,
    req.body as SymptomInput
  );
  res.status(200).json(new ApiResponse(200, symptom, "Symptom saved"));
}

export async function removeSymptom(
  req: Request,
  res: Response
): Promise<void> {
  await deleteSymptom(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "Symptom deleted"));
}

export async function putSymptomOrder(
  req: Request,
  res: Response
): Promise<void> {
  const symptoms = await reorderSymptoms(
    auditActor(req),
    req.body as ReorderInput
  );
  res.status(200).json(new ApiResponse(200, symptoms, "Symptoms reordered"));
}
