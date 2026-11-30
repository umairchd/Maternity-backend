const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});
const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

const toDate = (value: string) =>
  value.length === 10 ? new Date(`${value}T00:00:00`) : new Date(value);

export const formatDate = (value: string) => DATE_FORMAT.format(toDate(value));
export const formatShortDate = (value: string) =>
  SHORT_DATE_FORMAT.format(toDate(value));
export const formatDateTime = (value: string) =>
  DATE_TIME_FORMAT.format(toDate(value));
export const formatNumber = (value: number) => NUMBER_FORMAT.format(value);

export function initialsOf(name: string): string {
  const words = name
    .replace(/@.*/, "")
    .split(/[\s._-]+/)
    .filter(Boolean);
  const letters =
    words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return (
    letters
      .map((word) => word?.[0]?.toUpperCase() ?? "")
      .join("")
      .slice(0, 2) || "?"
  );
}
