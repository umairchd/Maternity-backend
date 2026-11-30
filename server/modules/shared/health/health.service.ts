import { prisma } from "../../../db";

export async function checkHealth(): Promise<{
  status: "ok" | "degraded";
  database: boolean;
  time: string;
}> {
  const database = await prisma.$queryRaw`SELECT 1`
    .then(() => true)
    .catch(() => false);
  return {
    status: database ? "ok" : "degraded",
    database,
    time: new Date().toISOString(),
  };
}
