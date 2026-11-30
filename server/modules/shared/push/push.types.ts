export interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export interface PushResult {
  delivered: number;
  failed: number;
  invalidTokens: string[];
}

export const emptyPushResult = (): PushResult => ({
  delivered: 0,
  failed: 0,
  invalidTokens: [],
});

export function chunk<T>(items: T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }
  return batches;
}
