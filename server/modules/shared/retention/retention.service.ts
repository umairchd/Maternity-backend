import { prisma } from "../../../db";
import { logger } from "../../../utils/logger";

const DAY_MS = 86_400_000;
const REVOKED_TOKEN_DAYS = 30;
const OUTBOX_DAYS = 7;

export async function runRetentionSweep(): Promise<void> {
  const now = Date.now();
  const [refreshTokens, resetTokens, outbox] = await Promise.all([
    prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date(now - DAY_MS) } },
          { revokedAt: { lt: new Date(now - REVOKED_TOKEN_DAYS * DAY_MS) } },
        ],
      },
    }),
    prisma.passwordResetToken.deleteMany({
      where: { expiresAt: { lt: new Date(now - DAY_MS) } },
    }),
    prisma.outboxEvent.deleteMany({
      where: {
        status: "done",
        processedAt: { lt: new Date(now - OUTBOX_DAYS * DAY_MS) },
      },
    }),
  ]);
  logger.info("Retention sweep finished", {
    refreshTokens: refreshTokens.count,
    resetTokens: resetTokens.count,
    outboxEvents: outbox.count,
  });
}
