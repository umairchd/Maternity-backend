import { runRetentionSweep } from "../modules/shared/retention/retention.service";
import { runInBackground } from "../utils/background";

const SWEEP_INTERVAL_MS = 24 * 60 * 60 * 1000;

let sweepTimer: ReturnType<typeof setInterval> | null = null;

function sweep(): void {
  runInBackground("Retention sweep", runRetentionSweep());
}

export function initJobs(): void {
  if (sweepTimer) return;
  sweep();
  sweepTimer = setInterval(sweep, SWEEP_INTERVAL_MS);
  sweepTimer.unref();
}

export function closeJobs(): void {
  if (!sweepTimer) return;
  clearInterval(sweepTimer);
  sweepTimer = null;
}
