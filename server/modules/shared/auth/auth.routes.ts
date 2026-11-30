import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { authenticate } from "../../../middlewares/auth";
import { validateBody } from "../../../middlewares/validator";
import {
  loginLimiter,
  productionOnly,
  strictLimiter,
} from "../../../middlewares/rateLimiter";
import {
  forgotPasswordSchema,
  loginSchema,
  logoutSchema,
  refreshSchema,
  resetPasswordSchema,
  signupSchema,
} from "./auth.validators";
import {
  getSession,
  postAdminLogin,
  postForgotPassword,
  postLogin,
  postLogout,
  postRefresh,
  postResetPassword,
  postSignup,
} from "./auth.controller";

const router = Router();

router.post(
  "/signup",
  ...productionOnly(strictLimiter),
  validateBody(signupSchema),
  asyncHandler(postSignup)
);
router.post(
  "/login",
  ...productionOnly(loginLimiter),
  validateBody(loginSchema),
  asyncHandler(postLogin)
);
router.post(
  "/admin/login",
  ...productionOnly(loginLimiter),
  validateBody(loginSchema),
  asyncHandler(postAdminLogin)
);
router.post("/refresh", validateBody(refreshSchema), asyncHandler(postRefresh));
router.post("/logout", validateBody(logoutSchema), asyncHandler(postLogout));
router.post(
  "/forgot-password",
  ...productionOnly(strictLimiter),
  validateBody(forgotPasswordSchema),
  asyncHandler(postForgotPassword)
);
router.post(
  "/reset-password",
  ...productionOnly(strictLimiter),
  validateBody(resetPasswordSchema),
  asyncHandler(postResetPassword)
);
router.get("/session", authenticate, asyncHandler(getSession));

export default router;
