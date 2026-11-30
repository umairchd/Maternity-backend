import jwt from "jsonwebtoken";
import { appConfig } from "../config/app.config";
import { parseDurationSeconds } from "./duration";
import type { Role } from "../../shared/constants";

export interface JWTPayload {
  id: string;
  role: Role;
  type?: "access";
}

const accessTtlSeconds = parseDurationSeconds(appConfig.jwt.expiresIn);
const issuer = appConfig.jwt.issuer;
const audience = appConfig.jwt.audience;

export function generateToken(payload: JWTPayload): string {
  return jwt.sign({ ...payload, type: "access" }, appConfig.jwt.secret, {
    expiresIn: accessTtlSeconds,
    issuer,
    audience,
  });
}

export function verifyToken(token: string): JWTPayload {
  try {
    const payload = jwt.verify(token, appConfig.jwt.secret, {
      issuer,
      audience,
    }) as JWTPayload;
    if (payload.type !== "access") {
      throw new Error("Invalid token type");
    }
    return payload;
  } catch {
    throw new Error("Invalid or expired token");
  }
}
