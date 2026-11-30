import type { Request, Response } from "express";
import { requireUser } from "../../../middlewares/auth";
import { ApiError } from "../../../utils/ApiError";
import { ApiResponse } from "../../../utils/ApiResponse";
import {
  clearRefreshCookie,
  readRefreshToken,
  setRefreshCookie,
} from "../../../utils/refreshTokens";
import type {
  ForgotPasswordInput,
  LoginInput,
  LogoutInput,
  RefreshInput,
  ResetPasswordInput,
  SignupInput,
} from "./auth.validators";
import {
  loginAdmin,
  loginMember,
  logoutSession,
  refreshSession,
  requestPasswordReset,
  resetPassword,
  signupMember,
  toSessionUser,
} from "./auth.service";

export async function postSignup(req: Request, res: Response): Promise<void> {
  const result = await signupMember(req.body as SignupInput, req);
  res.status(201).json(new ApiResponse(201, result, "Account created"));
}

export async function postLogin(req: Request, res: Response): Promise<void> {
  const result = await loginMember(req.body as LoginInput, req);
  res.status(200).json(new ApiResponse(200, result, "Signed in"));
}

export async function postAdminLogin(
  req: Request,
  res: Response
): Promise<void> {
  const { refreshToken, ...session } = await loginAdmin(
    req.body as LoginInput,
    req
  );
  setRefreshCookie(res, refreshToken);
  res.status(200).json(new ApiResponse(200, session, "Signed in"));
}

export async function postRefresh(req: Request, res: Response): Promise<void> {
  const presented = readRefreshToken(
    req,
    (req.body as RefreshInput).refreshToken
  );
  if (!presented)
    throw new ApiError(401, "Your session has ended. Sign in again.");

  let result;
  try {
    result = await refreshSession(presented, req);
  } catch (err) {
    if (presented.via === "cookie") clearRefreshCookie(res);
    throw err;
  }

  if (presented.via === "cookie") {
    setRefreshCookie(res, result.refreshToken);
    res
      .status(200)
      .json(new ApiResponse(200, { token: result.token }, "Session refreshed"));
    return;
  }
  res.status(200).json(new ApiResponse(200, result, "Session refreshed"));
}

export async function postLogout(req: Request, res: Response): Promise<void> {
  const body = req.body as LogoutInput;
  await logoutSession(
    readRefreshToken(req, body.refreshToken),
    body.deviceToken
  );
  clearRefreshCookie(res);
  res.status(200).json(new ApiResponse(200, null, "Signed out"));
}

export async function postForgotPassword(
  req: Request,
  res: Response
): Promise<void> {
  await requestPasswordReset((req.body as ForgotPasswordInput).email);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        null,
        "If an account exists for this email, we've sent a link to reset the password."
      )
    );
}

export async function postResetPassword(
  req: Request,
  res: Response
): Promise<void> {
  await resetPassword(req.body as ResetPasswordInput);
  res
    .status(200)
    .json(new ApiResponse(200, null, "Password updated. You can sign in now."));
}

export async function getSession(req: Request, res: Response): Promise<void> {
  res
    .status(200)
    .json(new ApiResponse(200, toSessionUser(requireUser(req)), "Session"));
}
