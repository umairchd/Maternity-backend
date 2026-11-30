import { dispatchOutbox } from "../outbox/outbox.service";
import { runRetentionSweep } from "../retention/retention.service";

export async function runDailyJobs(): Promise<{ outboxDelivered: number }> {
  const outboxDelivered = await dispatchOutbox();
  await runRetentionSweep();
  return { outboxDelivered };
}
