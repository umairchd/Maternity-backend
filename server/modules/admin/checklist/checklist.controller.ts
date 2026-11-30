import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type { ChecklistInput } from "./checklist.validators";
import {
  createChecklist,
  deleteChecklist,
  getChecklist,
  listChecklists,
  updateChecklist,
} from "./checklist.service";

export async function getChecklists(
  _req: Request,
  res: Response
): Promise<void> {
  res
    .status(200)
    .json(new ApiResponse(200, await listChecklists(), "Checklists"));
}

export async function getChecklistDetail(
  req: Request,
  res: Response
): Promise<void> {
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        await getChecklist(req.params.id as string),
        "Checklist"
      )
    );
}

export async function postChecklist(
  req: Request,
  res: Response
): Promise<void> {
  const checklist = await createChecklist(
    auditActor(req),
    req.body as ChecklistInput
  );
  res.status(201).json(new ApiResponse(201, checklist, "Checklist created"));
}

export async function patchChecklist(
  req: Request,
  res: Response
): Promise<void> {
  const checklist = await updateChecklist(
    auditActor(req),
    req.params.id as string,
    req.body as ChecklistInput
  );
  res.status(200).json(new ApiResponse(200, checklist, "Checklist saved"));
}

export async function removeChecklist(
  req: Request,
  res: Response
): Promise<void> {
  await deleteChecklist(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "Checklist deleted"));
}
