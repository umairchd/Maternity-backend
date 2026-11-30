import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { runDailyJobs } from "./cron.service";

export async function getDailyJobs(
  _req: Request,
  res: Response
): Promise<void> {
  const result = await runDailyJobs();
  res
    .status(200)
    .set("Cache-Control", "no-store")
    .json(new ApiResponse(200, result, "Daily jobs finished"));
}
