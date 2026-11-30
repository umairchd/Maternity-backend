import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { checkHealth } from "./health.service";

export async function getHealth(_req: Request, res: Response): Promise<void> {
  const health = await checkHealth();
  const status = health.database ? 200 : 503;
  res.status(status).json(new ApiResponse(status, health, "Health"));
}
