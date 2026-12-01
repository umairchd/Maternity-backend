import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { appConfig } from "../../../config/app.config";
import {
  chunk,
  emptyPushResult,
  type PushMessage,
  type PushResult,
} from "./push.types";

const APP_NAME = "maternity-fcm";
const FCM_BATCH_SIZE = 500;
// Created by the app (src/shared/lib/notifications.ts), so members can mute announcements there.
const ANDROID_CHANNEL_ID = "announcements";
const INVALID_TOKEN_CODES = new Set([
  "messaging/registration-token-not-registered",
  "messaging/invalid-registration-token",
  "messaging/invalid-argument",
]);

function fcmApp(): App {
  const existing = getApps().find((app) => app.name === APP_NAME);
  if (existing) return existing;
  const serviceAccount = JSON.parse(appConfig.fcm.serviceAccount) as Record<
    string,
    string
  >;
  return initializeApp({ credential: cert(serviceAccount) }, APP_NAME);
}

export async function sendFcm(
  tokens: string[],
  message: PushMessage
): Promise<PushResult> {
  const result = emptyPushResult();
  const messaging = getMessaging(fcmApp());
  for (const batch of chunk(tokens, FCM_BATCH_SIZE)) {
    const response = await messaging.sendEachForMulticast({
      tokens: batch,
      notification: { title: message.title, body: message.body },
      data: message.data,
      android: {
        priority: "high",
        notification: { channelId: ANDROID_CHANNEL_ID },
      },
      apns: { payload: { aps: { sound: "default" } } },
    });
    response.responses.forEach((item, index) => {
      if (item.success) {
        result.delivered += 1;
        return;
      }
      result.failed += 1;
      const token = batch[index];
      if (token && item.error && INVALID_TOKEN_CODES.has(item.error.code)) {
        result.invalidTokens.push(token);
      }
    });
  }
  return result;
}
