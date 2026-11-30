import { z } from "zod";
import { PUBLISH_STATUSES } from "../constants";
import { httpUrl, text } from "./common";
import { weekContentSchema } from "./content";

export const adminWeekSummarySchema = z.object({
  week: z.number().int(),
  size: z.string().nullable(),
  status: z.enum(PUBLISH_STATUSES),
  publishedAt: z.string().nullable(),
  updatedAt: z.string(),
});
export type AdminWeekSummary = z.infer<typeof adminWeekSummarySchema>;

export const adminWeekSchema = weekContentSchema.extend({
  status: z.enum(PUBLISH_STATUSES),
  publishedAt: z.string().nullable(),
  updatedAt: z.string(),
});
export type AdminWeek = z.infer<typeof adminWeekSchema>;

const optionalMeasure = (max: number, label: string) =>
  z
    .number({ invalid_type_error: `${label} must be a number` })
    .min(0, `${label} can't be negative`)
    .max(max, `${label} must be at most ${max}`)
    .nullable();

export const publishWeekSchema = z.object({
  size: text(60)
    .nullable()
    .transform((value) => value || null),
  imageUrl: httpUrl.nullable(),
  lengthCm: optionalMeasure(60, "Length"),
  weightG: optionalMeasure(6000, "Weight"),
  baby: text(2000).min(1, "Baby development is required"),
  mother: text(2000).min(1, "Mother's changes are required"),
  tip: text(500),
  symptoms: z.array(text(60).min(1)).max(12, "Add up to 12 symptoms"),
});
export type PublishWeekInput = z.infer<typeof publishWeekSchema>;
