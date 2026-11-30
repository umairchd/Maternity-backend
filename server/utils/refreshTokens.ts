import type { CookieOptions, Request, Response } from "express";
import type { User } from "@prisma/client";
import { prisma } from "../db";
import { appConfig } from "../config/app.config";
import { ApiError } from "./ApiError";
import { assertAccountActive } from "./accountStatus";
import { logger } from "./logger";
import { parseDurationMs } from "./duration";
import { randomToken, sha256 } from "./secureToken";

export const REFRESH_COOKIE_NAME = "rt";
const REFRESH_COOKIE_PATH = `${appConfig.apiPrefix}/auth`;

export const refreshTokenTtlMs = parseDurationMs(
  appConfig.jwt.refreshExpiresIn
);

export type SafeUser = Omit<User, "password">;

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: appConfig.isProduction,
    path: REFRESH_COOKIE_PATH,
  };
}

export function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    ...baseCookieOptions(),
    maxAge: refreshTokenTtlMs,
  });
}

export function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, baseCookieOptions());
}

export interface PresentedRefreshToken {
  raw: string;
  via: "body" | "cookie";
}

export function readRefreshToken(
  req: Request,
  bodyToken: string | undefined
): PresentedRefreshToken | null {
  if (bodyToken) return { raw: bodyToken, via: "body" };
  const cookie = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  return cookie ? { raw: cookie, via: "cookie" } : null;
}

function clientIp(req: Request): string | undefined {
  return req.ip ?? req.socket?.remoteAddress ?? undefined;
}

function userAgentOf(req: Request): string | undefined {
  const ua = req.headers["user-agent"];
  return typeof ua === "string" ? ua.slice(0, 400) : undefined;
}

export async function issueRefreshToken(
  userId: string,
  req: Request
): Promise<{ token: string; id: string }> {
  const token = randomToken();
  const record = await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + refreshTokenTtlMs),
      createdByIp: clientIp(req),
      userAgent: userAgentOf(req),
    },
    select: { id: true },
  });
  return { token, id: record.id };
}

export async function rotateRefreshToken(
  rawToken: string,
  req: Request
): Promise<{ user: SafeUser; token: string }> {
  const record = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(rawToken) },
    include: { user: { omit: { password: true } } },
  });

  if (!record)
    throw new ApiError(401, "Your session has ended. Sign in again.");

  if (record.replacedById) {
    logger.warn("Refresh-token reuse detected; revoking all sessions", {
      userId: record.userId,
    });
    await revokeAllForUser(record.userId);
    throw new ApiError(401, "Your session has ended. Sign in again.");
  }
  if (record.revokedAt || record.expiresAt.getTime() < Date.now()) {
    throw new ApiError(401, "Your session has ended. Sign in again.");
  }

  assertAccountActive(record.user.status);

  const next = await issueRefreshToken(record.userId, req);
  await prisma.refreshToken.update({
    where: { id: record.id },
    data: { revokedAt: new Date(), replacedById: next.id },
  });
  return { user: record.user, token: next.token };
}

export async function revokeRefreshToken(rawToken: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { tokenHash: sha256(rawToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function revokeAllForUser(userId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
