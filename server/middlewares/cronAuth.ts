import type { Request, Response, NextFunction } from "express";
import { appConfig } from "../config/app.config";
import { isServerless } from "../config/platform";
import { ApiError } from "../utils/ApiError";
import { logger } from "../utils/logger";
import { safeEqual } from "../utils/secureToken";

if (isServerless && !appConfig.cronSecret) {
  logger.warn(
    "CRON_SECRET is not set — the daily clean-up and outbox retry will not run."
  );
}

export function cronAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const secret = appConfig.cronSecret;
  const header = req.headers.authorization ?? "";
  if (!secret || !safeEqual(header, `Bearer ${secret}`)) {
    throw new ApiError(401, "Unauthorized");
  }
  next();
}
