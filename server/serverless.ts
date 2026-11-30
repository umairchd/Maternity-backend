import type { IncomingMessage, ServerResponse } from "http";
import { initializeApp } from "./app";
import { relayOutboxOnTraffic } from "./modules/shared/outbox/outbox.service";

type NodeHandler = (req: IncomingMessage, res: ServerResponse) => void;

const PLATFORM_REQUEST_HELPERS = ["body", "query", "cookies"];
const PLATFORM_RESPONSE_HELPERS = ["status", "send", "json", "redirect"];

function removeOwnProperties(target: object, keys: string[]): void {
  for (const key of keys) Reflect.deleteProperty(target, key);
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const app = (await initializeApp()) as unknown as NodeHandler;
  removeOwnProperties(req, PLATFORM_REQUEST_HELPERS);
  removeOwnProperties(res, PLATFORM_RESPONSE_HELPERS);
  relayOutboxOnTraffic();
  app(req, res);
}
