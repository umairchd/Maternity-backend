import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError, type ZodTypeAny } from "zod";
import { ApiError } from "../utils/ApiError";

function fieldLabel(path: (string | number)[]): string {
  const last = [...path].reverse().find((part) => typeof part === "string");
  if (!last) return "";
  const words = last.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function readableMessage(issue: ZodError["errors"][number]): string {
  if (issue.code === "custom") return issue.message;
  const label = fieldLabel(issue.path);
  return label ? `${label}: ${issue.message}` : issue.message;
}

function toApiError(error: ZodError, fallback: string): ApiError {
  const errors = error.errors.map((err) => ({
    field: err.path.join("."),
    message: err.message,
  }));
  const first = error.errors[0];
  return new ApiError(400, first ? readableMessage(first) : fallback, errors);
}

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(toApiError(error, "Validation failed"));
      }
      next(error);
    }
  };
};

export const validateBody = (schema: ZodTypeAny) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body ?? {});
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(toApiError(error, "Validation failed"));
      }
      next(error);
    }
  };
};

function setParsed(
  req: Request,
  key: "query" | "params",
  value: unknown
): void {
  Object.defineProperty(req, key, {
    value,
    writable: true,
    configurable: true,
    enumerable: true,
  });
}

export const validateQuery = (schema: AnyZodObject) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      setParsed(req, "query", await schema.parseAsync(req.query));
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(toApiError(error, "Invalid query parameters"));
      }
      next(error);
    }
  };
};

export const validateParams = (schema: AnyZodObject) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      setParsed(req, "params", await schema.parseAsync(req.params));
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return next(toApiError(error, "Invalid route parameters"));
      }
      next(error);
    }
  };
};
