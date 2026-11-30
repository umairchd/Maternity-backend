import { appEnv, env } from "./env";

function decodeMaybeBase64(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("{") || trimmed.startsWith("-----")) {
    return trimmed.replace(/\\n/g, "\n");
  }
  return Buffer.from(trimmed, "base64").toString("utf8");
}

export const appConfig = {
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  appEnv,
  isProduction: env.NODE_ENV === "production",
  isDevelopment: env.NODE_ENV === "development",
  databaseUrl: env.DATABASE_URL,
  db: {
    poolMax: env.DB_POOL_MAX,
    idleTimeoutMs: env.DB_POOL_IDLE_TIMEOUT_MS,
    connectionTimeoutMs: env.DB_CONNECTION_TIMEOUT_MS,
    statementTimeoutMs: env.DB_STATEMENT_TIMEOUT_MS,
  },
  apiPrefix: "/api",
  frontendUrl: env.FRONTEND_URL,
  publicBaseUrl: env.PUBLIC_BASE_URL.replace(/\/+$/, ""),
  cronSecret: env.CRON_SECRET,
  security: {
    fieldEncryptionKey: env.FIELD_ENCRYPTION_KEY,
  },
  jwt: {
    secret: env.JWT_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET || env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
    issuer: "maternity-api",
    audience: "maternity-client",
  },
  passwordReset: {
    expiresIn: env.PASSWORD_RESET_EXPIRES_IN,
  },
  smtp: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    user: env.SMTP_USER,
    password: env.SMTP_PASSWORD,
    from: env.SMTP_FROM || env.SMTP_USER || "no-reply@example.com",
  },
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
    get enabled() {
      return Boolean(
        env.CLOUDINARY_CLOUD_NAME &&
        env.CLOUDINARY_API_KEY &&
        env.CLOUDINARY_API_SECRET
      );
    },
  },
  fcm: {
    serviceAccount: decodeMaybeBase64(env.FIREBASE_SERVICE_ACCOUNT),
    get enabled() {
      return Boolean(env.FIREBASE_SERVICE_ACCOUNT);
    },
  },
} as const;
