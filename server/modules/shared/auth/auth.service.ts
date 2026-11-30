import bcrypt from "bcrypt";
import type { Request } from "express";
import { prisma } from "../../../db";
import { appConfig } from "../../../config/app.config";
import { ApiError } from "../../../utils/ApiError";
import { assertAccountActive } from "../../../utils/accountStatus";
import { parseDurationMs } from "../../../utils/duration";
import { generateToken } from "../../../utils/jwt";
import { logger } from "../../../utils/logger";
import {
  issueRefreshToken,
  revokeAllForUser,
  revokeRefreshToken,
  rotateRefreshToken,
  type PresentedRefreshToken,
  type SafeUser,
} from "../../../utils/refreshTokens";
import { randomToken, sha256 } from "../../../utils/secureToken";
import { getMemberProfile } from "../../member/profile/profile.service";
import { sendPasswordResetEmail } from "../notify/notify.service";
import type { Role } from "../../../../shared/constants";
import type {
  AdminAuth,
  LoginInput,
  MemberAuth,
  ResetPasswordInput,
  SessionUser,
  SignupInput,
} from "./auth.validators";

const SALT_ROUNDS = 12;
const INVALID_CREDENTIALS = "Incorrect email or password";
const TIMING_DUMMY_HASH =
  "$2b$12$RsfQELHBhqVaya6RoJLoGO.vwguDGtaFL.E2G2jU/y1qTDnIb035G";
const resetTtlMs = parseDurationMs(appConfig.passwordReset.expiresIn);

export function toSessionUser(
  user: Pick<SafeUser, "id" | "email" | "name" | "role">
): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as Role,
  };
}

function accessTokenFor(user: Pick<SafeUser, "id" | "role">): string {
  return generateToken({ id: user.id, role: user.role as Role });
}

async function verifyCredentials(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const matches = await bcrypt.compare(
    input.password,
    user?.password ?? TIMING_DUMMY_HASH
  );
  if (!user || !matches) throw new ApiError(401, INVALID_CREDENTIALS);
  assertAccountActive(user.status);
  return user;
}

async function issueMemberSession(
  userId: string,
  req: Request
): Promise<MemberAuth> {
  const [user, refresh] = await Promise.all([
    getMemberProfile(userId),
    issueRefreshToken(userId, req),
  ]);
  return {
    user,
    token: accessTokenFor({ id: userId, role: "member" }),
    refreshToken: refresh.token,
  };
}

export async function signupMember(
  input: SignupInput,
  req: Request
): Promise<MemberAuth> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists", [
      { field: "email", message: "An account with this email already exists" },
    ]);
  }
  const user = await prisma.user.create({
    data: {
      email: input.email,
      password: await bcrypt.hash(input.password, SALT_ROUNDS),
      role: "member",
      lastActiveAt: new Date(),
    },
    select: { id: true },
  });
  return issueMemberSession(user.id, req);
}

export async function loginMember(
  input: LoginInput,
  req: Request
): Promise<MemberAuth> {
  const user = await verifyCredentials(input);
  if (user.role !== "member") {
    throw new ApiError(403, "This account can't sign in to the app");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { lastActiveAt: new Date() },
  });
  return issueMemberSession(user.id, req);
}

export async function loginAdmin(
  input: LoginInput,
  req: Request
): Promise<AdminAuth & { refreshToken: string }> {
  const user = await verifyCredentials(input);
  if (user.role !== "admin") {
    throw new ApiError(403, "This account can't sign in to the admin panel");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { lastActiveAt: new Date() },
  });
  const refresh = await issueRefreshToken(user.id, req);
  return {
    user: toSessionUser(user),
    token: accessTokenFor(user),
    refreshToken: refresh.token,
  };
}

export async function refreshSession(
  presented: PresentedRefreshToken,
  req: Request
): Promise<{ token: string; refreshToken: string }> {
  const { user, token } = await rotateRefreshToken(presented.raw, req);
  return { token: accessTokenFor(user), refreshToken: token };
}

export async function logoutSession(
  presented: PresentedRefreshToken | null,
  deviceToken: string | undefined
): Promise<void> {
  await Promise.all([
    presented ? revokeRefreshToken(presented.raw) : Promise.resolve(),
    deviceToken
      ? prisma.device.deleteMany({ where: { token: deviceToken } })
      : Promise.resolve(),
  ]);
}

export async function requestPasswordReset(email: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, status: true },
  });
  if (!user || user.status !== "active") {
    logger.info("Password reset requested for an unknown or blocked account");
    return;
  }
  const token = randomToken(32);
  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + resetTtlMs),
      },
    }),
  ]);
  const link = `${appConfig.publicBaseUrl}/reset-password?token=${encodeURIComponent(token)}`;
  await sendPasswordResetEmail(
    user.email,
    link,
    appConfig.passwordReset.expiresIn
  );
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: sha256(input.token) },
  });
  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    throw new ApiError(
      400,
      "This reset link has expired or was already used. Request a new one."
    );
  }
  const password = await bcrypt.hash(input.password, SALT_ROUNDS);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { password } }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);
  await revokeAllForUser(record.userId);
}
