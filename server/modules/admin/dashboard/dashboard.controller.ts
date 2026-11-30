import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { getDashboard } from "./dashboard.service";

export async function getDashboardStats(
  _req: Request,
  res: Response
): Promise<void> {
  res.status(200).json(new ApiResponse(200, await getDashboard(), "Dashboard"));
}
