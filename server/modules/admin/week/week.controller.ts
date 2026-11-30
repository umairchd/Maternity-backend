import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type { PublishWeekInput } from "./week.validators";
import { getWeek, listWeeks, publishWeek } from "./week.service";

const weekOf = (req: Request): number =>
  (req.params as unknown as { week: number }).week;

export async function getWeeks(_req: Request, res: Response): Promise<void> {
  res.status(200).json(new ApiResponse(200, await listWeeks(), "Weeks"));
}

export async function getWeekContent(
  req: Request,
  res: Response
): Promise<void> {
  res
    .status(200)
    .json(new ApiResponse(200, await getWeek(weekOf(req)), "Week"));
}

export async function putWeek(req: Request, res: Response): Promise<void> {
  const week = await publishWeek(
    auditActor(req),
    weekOf(req),
    req.body as PublishWeekInput
  );
  res
    .status(200)
    .json(new ApiResponse(200, week, `Week ${week.week} published`));
}
