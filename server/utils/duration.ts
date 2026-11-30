export function parseDurationMs(input: string): number {
  const match = input.trim().match(/^(\d+)\s*([smhdwy])$/i);
  if (!match || !match[1] || !match[2]) {
    throw new Error(`Invalid duration string: ${input}`);
  }
  const value = Number(match[1]);
  const unit = match[2].toLowerCase() as "s" | "m" | "h" | "d" | "w" | "y";
  const multiplier = {
    s: 1_000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
    w: 604_800_000,
    y: 31_557_600_000,
  }[unit];
  return value * multiplier;
}

export function parseDurationSeconds(input: string): number {
  return Math.floor(parseDurationMs(input) / 1000);
}
