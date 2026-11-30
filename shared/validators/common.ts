import { z } from "zod";
import { isISODate } from "../utils/dates";

export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD format")
  .refine(isISODate, "Enter a real calendar date");

export const timeOfDay = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use the HH:mm format");

export const isoDateTime = z
  .string()
  .datetime({ offset: true, message: "Use an ISO 8601 timestamp" });

export const recordId = z
  .string()
  .trim()
  .min(1, "Id is required")
  .max(64, "Id is too long")
  .regex(/^[A-Za-z0-9_-]+$/, "Id may only contain letters, digits, - and _");

export const slugId = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(
    /^[a-z0-9][a-z0-9.-]*$/,
    "Use lowercase letters, digits, dots and dashes"
  );

export const uuid = z.string().uuid("Invalid id");

export const httpUrl = z
  .string()
  .trim()
  .max(2048)
  .url("Enter a valid URL")
  .refine((value) => /^https?:\/\//i.test(value), "Use an http(s) URL");

export const text = (max: number) => z.string().trim().max(max);

export const requiredText = (label: string, max: number, min = 1) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(
      min,
      min > 1
        ? `${label} must be at least ${min} characters`
        : `${label} is required`
    )
    .max(max, `${label} must be at most ${max} characters`);

export const booleanQuery = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PageQuery = z.infer<typeof pageQuerySchema>;

export const reorderSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(500),
});
export type ReorderInput = z.infer<typeof reorderSchema>;

export const uploadResultSchema = z.object({ url: z.string() });
export type UploadResult = z.infer<typeof uploadResultSchema>;
