import type { Request, Response, NextFunction } from "express";
import { FilterXSS } from "xss";

const SKIP_KEYS = new Set(["password", "token", "refreshToken", "deviceToken"]);
const MAX_DEPTH = 10;

const stripTags = new FilterXSS({
  whiteList: {},
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style"],
  escapeHtml: (html) => html,
});

function sanitizeValue(value: unknown, depth: number): unknown {
  if (typeof value === "string") return stripTags.process(value);
  if (depth > MAX_DEPTH || value === null || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  const sanitized: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    sanitized[key] = SKIP_KEYS.has(key) ? item : sanitizeValue(item, depth + 1);
  }
  return sanitized;
}

export function sanitizeInput(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const contentType = req.headers["content-type"] || "";
  if (contentType.includes("multipart/form-data")) {
    next();
    return;
  }
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body, 0);
  }
  next();
}
