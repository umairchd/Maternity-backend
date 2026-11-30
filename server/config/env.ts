import "dotenv/config";
import crypto from "crypto";
import { z } from "zod";
import { decodeEncryptionKey } from "../utils/encryptionKey";
import { isServerless, platformEnvDefaults } from "./platform";

const isProduction = isServerless || process.env.NODE_ENV === "production";

const duration = z
  .string()
  .regex(/^\d+\s*[smhdwy]$/i, "Use a duration like 15m, 12h, 7d, 4w or 1y");

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  APP_ENV: z.enum(["development", "staging", "production"]).optional(),
  PORT: z.coerce.number().int().positive().default(5000),

  DATABASE_URL: z
    .string({ required_error: "DATABASE_URL is required" })
    .min(1, "DATABASE_URL is required"),
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  DB_POOL_IDLE_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  DB_CONNECTION_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  DB_STATEMENT_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),

  FRONTEND_URL: z.string().min(1).default("http://localhost:5000"),
  PUBLIC_BASE_URL: z.string().url().default("http://localhost:5000"),

  JWT_SECRET: z
    .string({ required_error: "JWT_SECRET is required" })
    .min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_SECRET must be at least 32 characters")
    .optional(),
  JWT_EXPIRES_IN: duration.default("15m"),
  JWT_REFRESH_EXPIRES_IN: duration.default("90d"),
  PASSWORD_RESET_EXPIRES_IN: duration.default("1h"),

  FIELD_ENCRYPTION_KEY: z
    .string()
    .refine(
      (v) => v === "" || decodeEncryptionKey(v) !== null,
      "FIELD_ENCRYPTION_KEY must be 32 bytes: 64 hex characters or base64 (generate one with: openssl rand -hex 32)"
    )
    .default(""),

  CRON_SECRET: z
    .string()
    .refine(
      (v) => v === "" || v.length >= 16,
      "CRON_SECRET must be at least 16 characters"
    )
    .default(""),

  SMTP_HOST: z.string().default("smtp.example.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => (v ? v === "true" : undefined)),
  SMTP_USER: z.string().default(""),
  SMTP_PASSWORD: z.string().default(""),
  SMTP_FROM: z.string().default(""),

  CLOUDINARY_CLOUD_NAME: z.string().trim().default(""),
  CLOUDINARY_API_KEY: z.string().trim().default(""),
  CLOUDINARY_API_SECRET: z.string().trim().default(""),

  FIREBASE_SERVICE_ACCOUNT: z.string().default(""),
});

const validatedEnvSchema = envSchema.superRefine((value, ctx) => {
  if (value.NODE_ENV !== "production") return;
  if (!value.FIELD_ENCRYPTION_KEY) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["FIELD_ENCRYPTION_KEY"],
      message:
        "FIELD_ENCRYPTION_KEY is required in production (generate one with: openssl rand -hex 32)",
    });
  }
  if (!value.JWT_REFRESH_SECRET) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["JWT_REFRESH_SECRET"],
      message: "JWT_REFRESH_SECRET is required in production",
    });
  }
});

const rawEnv: Record<string, string | undefined> = {};
for (const [key, value] of Object.entries(process.env)) {
  rawEnv[key] = value === "" ? undefined : value;
}
for (const [key, value] of Object.entries(platformEnvDefaults)) {
  rawEnv[key] ??= value;
}

const ephemeralSecrets: string[] = [];
if (!isProduction && !rawEnv.JWT_SECRET) {
  rawEnv.JWT_SECRET = crypto.randomBytes(48).toString("hex");
  ephemeralSecrets.push("JWT_SECRET");
}

const parsed = validatedEnvSchema.safeParse(rawEnv);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  • ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n");
  console.error(
    `\n❌ Invalid environment configuration:\n${issues}\n\n` +
      (isServerless
        ? `Set them in the Vercel project's Environment Variables, then redeploy.\n`
        : `Copy .example.env to .env and fill in the required values, then restart.\n`)
  );
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;

export const appEnv =
  env.APP_ENV ?? (env.NODE_ENV === "production" ? "production" : "development");

if (ephemeralSecrets.length > 0) {
  console.warn(
    `⚠️  ${ephemeralSecrets.join(", ")} not set — generated an ephemeral secret ` +
      `for this dev session. Existing tokens are invalidated on every restart; ` +
      `set a stable value in .env to avoid that.`
  );
}
