import { appConfig } from "../../../config/app.config";
import { logger } from "../../../utils/logger";
import {
  emptyPushResult,
  type PushMessage,
  type PushResult,
} from "./push.types";

export function isPushConfigured(): boolean {
  return appConfig.fcm.enabled;
}

export function isPushAvailable(): boolean {
  return isPushConfigured() || !appConfig.isProduction;
}

function standIn(tokens: string[], message: PushMessage): PushResult {
  if (appConfig.isProduction) {
    logger.error("Firebase is not configured; push not sent", {
      devices: tokens.length,
    });
    return { delivered: 0, failed: tokens.length, invalidTokens: [] };
  }
  logger.warn("[dev push] Firebase not configured — logged instead of sent", {
    devices: tokens.length,
    title: message.title,
    body: message.body,
  });
  return { delivered: tokens.length, failed: 0, invalidTokens: [] };
}

export async function sendPush(
  tokens: string[],
  message: PushMessage
): Promise<PushResult> {
  if (tokens.length === 0) return emptyPushResult();
  if (!isPushConfigured()) return standIn(tokens, message);
  try {
    const { sendFcm } = await import("./fcm");
    return await sendFcm(tokens, message);
  } catch (err) {
    logger.error("FCM send failed", {
      devices: tokens.length,
      error: err instanceof Error ? err.message : String(err),
    });
    return { delivered: 0, failed: tokens.length, invalidTokens: [] };
  }
}
