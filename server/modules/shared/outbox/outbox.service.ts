import type { Prisma } from "@prisma/client";
import { prisma, type Db } from "../../../db";
import { runInBackground } from "../../../utils/background";
import { logger } from "../../../utils/logger";

export type OutboxHandler = (payload: Record<string, unknown>) => Promise<void>;

const handlers = new Map<string, OutboxHandler>();

export function registerOutboxHandler(
  topic: string,
  handler: OutboxHandler
): void {
  handlers.set(topic, handler);
}

export async function enqueueOutbox(
  tx: Db,
  topic: string,
  payload: Record<string, unknown>
): Promise<void> {
  await tx.outboxEvent.create({
    data: { topic, payload: payload as Prisma.InputJsonValue },
  });
}

const MAX_ATTEMPTS = 5;
const SENDING_LEASE_MS = 5 * 60 * 1000;

let inFlight: Promise<number> | null = null;

export async function dispatchOutbox(limit = 25): Promise<number> {
  if (inFlight) return inFlight;
  inFlight = (async () => {
    const staleCutoff = new Date(Date.now() - SENDING_LEASE_MS);
    const pending = await prisma.outboxEvent.findMany({
      where: {
        OR: [
          { status: "pending" },
          { status: "sending", updatedAt: { lt: staleCutoff } },
        ],
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });

    let delivered = 0;
    for (const event of pending) {
      const claimed = await prisma.outboxEvent.updateMany({
        where: { id: event.id, status: event.status },
        data: { status: "sending", attempts: { increment: 1 } },
      });
      if (claimed.count === 0) continue;

      const handler = handlers.get(event.topic);
      try {
        if (!handler) {
          throw new Error(`no handler registered for topic "${event.topic}"`);
        }
        await handler((event.payload ?? {}) as Record<string, unknown>);
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: { status: "done", processedAt: new Date(), lastError: null },
        });
        delivered += 1;
      } catch (err) {
        const attempts = event.attempts + 1;
        const message = err instanceof Error ? err.message : String(err);
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: {
            status: attempts >= MAX_ATTEMPTS ? "failed" : "pending",
            lastError: message,
          },
        });
        logger.error("Outbox event failed", {
          topic: event.topic,
          eventId: event.id,
          attempts,
          error: message,
        });
      }
    }
    return delivered;
  })();
  try {
    return await inFlight;
  } finally {
    inFlight = null;
  }
}

export function drainOutboxSoon(): void {
  runInBackground("Outbox drain", dispatchOutbox());
}

const TRAFFIC_RELAY_INTERVAL_MS = 60_000;

let lastTrafficRelayAt = 0;

export function relayOutboxOnTraffic(): void {
  const now = Date.now();
  if (now - lastTrafficRelayAt < TRAFFIC_RELAY_INTERVAL_MS) return;
  lastTrafficRelayAt = now;
  drainOutboxSoon();
}

let relayTimer: ReturnType<typeof setInterval> | null = null;

export function startOutboxRelay(intervalMs = 30_000): void {
  if (relayTimer) return;
  relayTimer = setInterval(() => {
    runInBackground("Outbox relay tick", dispatchOutbox());
  }, intervalMs);
  relayTimer.unref?.();
}

export function stopOutboxRelay(): void {
  if (relayTimer) {
    clearInterval(relayTimer);
    relayTimer = null;
  }
}
