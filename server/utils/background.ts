import { waitUntil } from "@vercel/functions";
import { logger } from "./logger";

export function runInBackground(label: string, work: Promise<unknown>): void {
  waitUntil(
    work.catch((err: unknown) =>
      logger.error(`${label} failed`, {
        error: err instanceof Error ? err.message : String(err),
      })
    )
  );
}
