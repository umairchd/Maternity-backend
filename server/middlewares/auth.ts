import type { Request, Response, NextFunction } from "express";
import { verifyToken, type JWTPayload } from "../utils/jwt";
import { prisma } from "../db";
import { ApiError } from "../utils/ApiError";
import { assertAccountActive } from "../utils/accountStatus";
import { runInBackground } from "../utils/background";
import type { SafeUser } from "../utils/refreshTokens";
import { asyncHandler } from "./asyncHandler";
import type { Role } from "../../shared/constants";

export type AuthenticatedUser = SafeUser;

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      auth?: JWTPayload;
    }
  }
}

const ACTIVITY_WRITE_INTERVAL_MS = 15 * 60 * 1000;

export function requireUser(req: Request): AuthenticatedUser {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized");
  }
  return req.user;
}

function bearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  return header.substring(7);
}

async function touchActivity(user: AuthenticatedUser): Promise<void> {
  const last = user.lastActiveAt?.getTime() ?? 0;
  if (Date.now() - last < ACTIVITY_WRITE_INTERVAL_MS) return;
  await prisma.user
    .update({ where: { id: user.id }, data: { lastActiveAt: new Date() } })
    .catch(() => undefined);
}

export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const token = bearerToken(req);
    if (!token) {
      throw new ApiError(401, "Unauthorized - No token provided");
    }

    let payload: JWTPayload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new ApiError(401, "Unauthorized - Invalid or expired token");
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      omit: { password: true },
    });
    if (!user) {
      throw new ApiError(401, "Unauthorized - User not found");
    }
    assertAccountActive(user.status);

    req.user = user;
    req.auth = payload;
    runInBackground("Activity update", touchActivity(user));
    next();
  }
);

export function authorize(...roles: Role[]) {
  return asyncHandler(
    async (req: Request, _res: Response, next: NextFunction) => {
      const user = requireUser(req);
      if (!roles.includes(user.role as Role)) {
        throw new ApiError(403, "Forbidden - Insufficient permissions");
      }
      next();
    }
  );
}

export const isAdmin = authorize("admin");
export const isMember = authorize("member");
