import { z } from "zod";
import { ROLES } from "../constants";
import { memberProfileSchema } from "./member";

export const emailField = z
  .string({ required_error: "Email is required" })
  .trim()
  .toLowerCase()
  .email("Enter a valid email address")
  .max(254);

export const passwordField = z
  .string({ required_error: "Password is required" })
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters")
  .refine(
    (value) => /[A-Za-z]/.test(value) && /\d/.test(value),
    "Password must include a letter and a number"
  );

export const signupSchema = z.object({
  email: emailField,
  password: passwordField,
});
export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required").max(128),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({
  refreshToken: z.string().min(1).max(200).optional(),
});
export type RefreshInput = z.infer<typeof refreshSchema>;

export const logoutSchema = z.object({
  refreshToken: z.string().min(1).max(200).optional(),
  deviceToken: z.string().min(1).max(4096).optional(),
});
export type LogoutInput = z.infer<typeof logoutSchema>;

export const forgotPasswordSchema = z.object({
  email: emailField,
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().min(20, "This reset link is invalid").max(200),
  password: passwordField,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const sessionUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().nullable(),
  role: z.enum(ROLES),
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

export const memberAuthSchema = z.object({
  user: memberProfileSchema,
  token: z.string(),
  refreshToken: z.string(),
});
export type MemberAuth = z.infer<typeof memberAuthSchema>;

export const adminAuthSchema = z.object({
  user: sessionUserSchema,
  token: z.string(),
});
export type AdminAuth = z.infer<typeof adminAuthSchema>;

export const refreshResultSchema = z.object({
  token: z.string(),
  refreshToken: z.string().optional(),
});
export type RefreshResult = z.infer<typeof refreshResultSchema>;
