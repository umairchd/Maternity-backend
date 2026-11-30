import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import type { Request, RequestHandler } from "express";
import { appConfig } from "../config/app.config";

const getClientIp = (req: Request): string =>
  ipKeyGenerator(req.ip || req.socket.remoteAddress || "unknown");

const limiter = (
  windowMs: number,
  max: number,
  message: string,
  skipSuccessfulRequests = false
) =>
  rateLimit({
    windowMs,
    max,
    message: {
      statusCode: 429,
      data: null,
      message,
      success: false,
      errors: [],
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    keyGenerator: getClientIp,
  });

export const apiLimiter = limiter(
  15 * 60 * 1000,
  3000,
  "Too many requests. Please try again later."
);

export const loginLimiter = limiter(
  15 * 60 * 1000,
  20,
  "Too many sign-in attempts. Please wait a few minutes and try again.",
  true
);

export const strictLimiter = limiter(
  15 * 60 * 1000,
  10,
  "Too many requests. Please wait a few minutes and try again."
);

export function productionOnly(handler: RequestHandler): RequestHandler[] {
  return appConfig.isDevelopment ? [] : [handler];
}
