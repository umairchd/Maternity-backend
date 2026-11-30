import { attachDatabasePool } from "@vercel/functions";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { appConfig } from "../config/app.config";
import { isServerless } from "../config/platform";
import { fieldEncryptionExtension } from "./encryption";

const poolConfig = {
  connectionString: appConfig.databaseUrl,
  max: appConfig.db.poolMax,
  idleTimeoutMillis: appConfig.db.idleTimeoutMs,
  connectionTimeoutMillis: appConfig.db.connectionTimeoutMs,
};

function createServerlessAdapter(): PrismaPg {
  const pool = new Pool({
    ...poolConfig,
    query_timeout: appConfig.db.statementTimeoutMs,
  });
  attachDatabasePool(pool);
  return new PrismaPg(pool);
}

const adapter = isServerless
  ? createServerlessAdapter()
  : new PrismaPg({
      ...poolConfig,
      statement_timeout: appConfig.db.statementTimeoutMs,
      idle_in_transaction_session_timeout: appConfig.db.statementTimeoutMs,
    });
const prisma = new PrismaClient({ adapter }).$extends(fieldEncryptionExtension);

export type Db = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

export { prisma };
