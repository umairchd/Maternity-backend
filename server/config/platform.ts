export const isServerless = process.env.SERVERLESS === "1";

const toOrigin = (host: string | undefined): string | null =>
  host ? `https://${host}` : null;

const productionOrigin = toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
const branchOrigin = toOrigin(process.env.VERCEL_BRANCH_URL);
const deploymentOrigin = toOrigin(process.env.VERCEL_URL);

export const platformOrigins: string[] = isServerless
  ? [productionOrigin, branchOrigin, deploymentOrigin].filter(
      (origin): origin is string => origin !== null
    )
  : [];

const ownOrigin =
  process.env.VERCEL_ENV === "production"
    ? productionOrigin
    : (branchOrigin ?? deploymentOrigin);

const APP_ENV_BY_VERCEL_ENV: Record<string, string> = {
  production: "production",
  preview: "staging",
  development: "development",
};

export const platformEnvDefaults: Record<string, string | undefined> =
  isServerless
    ? {
        NODE_ENV: "production",
        APP_ENV: APP_ENV_BY_VERCEL_ENV[process.env.VERCEL_ENV ?? ""],
        FRONTEND_URL: ownOrigin ?? undefined,
        PUBLIC_BASE_URL: ownOrigin ?? undefined,
        DB_POOL_MAX: "5",
        DB_POOL_IDLE_TIMEOUT_MS: "5000",
      }
    : {};
