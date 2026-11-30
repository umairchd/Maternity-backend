import { ApiError } from "./ApiError";

export const BLOCKED_ACCOUNT_MESSAGE =
  "This account has been blocked. Please contact support.";

export function assertAccountActive(status: string): void {
  if (status !== "active") {
    throw new ApiError(403, BLOCKED_ACCOUNT_MESSAGE);
  }
}
