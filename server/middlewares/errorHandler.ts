import { Request, Response, NextFunction } from "express";
import { MulterError } from "multer";
import { Prisma } from "@prisma/client";
import { appConfig } from "../config/app.config";
import { ApiError } from "../utils/ApiError";
import { logger } from "../utils/logger";

const PRISMA_ERRORS: Record<string, ApiError> = {
  P2025: new ApiError(404, "Not found"),
  P2002: new ApiError(409, "This already exists"),
  P2003: new ApiError(422, "A linked item doesn't exist"),
};

function normalizeError(err: unknown): unknown {
  if (err instanceof MulterError) {
    return err.code === "LIMIT_FILE_SIZE"
      ? new ApiError(413, "File is too large")
      : new ApiError(400, err.message);
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    return PRISMA_ERRORS[err.code] ?? err;
  }
  return err;
}

export function errorHandler(
  rawErr: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const err = normalizeError(rawErr);
  const isApiError = err instanceof ApiError;
  const statusCode = isApiError ? err.statusCode : 500;
  const message = err instanceof Error ? err.message : "Internal Server Error";
  const errors = isApiError ? err.errors : [];
  const stack = err instanceof Error ? err.stack : undefined;

  const isServerError = statusCode >= 500;
  logger.log(isServerError ? "error" : "warn", "Request failed", {
    error: message,
    ...(isServerError ? { stack } : {}),
    statusCode,
    requestId: req.id,
    path: req.path,
    method: req.method,
  });

  const publicMessage =
    isApiError || !appConfig.isProduction ? message : "Internal Server Error";

  res.status(statusCode).json({
    statusCode,
    data: null,
    message: publicMessage,
    success: false,
    errors,
    ...(appConfig.isDevelopment && stack ? { stack } : {}),
  });
}

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(new ApiError(404, `Not Found - ${req.originalUrl}`));
}
