import { z } from "zod";
import {
  APPOINTMENT_TYPES,
  BREAST_SIDES,
  DIAPER_KINDS,
  SEVERITIES,
} from "../constants";
import {
  isoDate,
  isoDateTime,
  recordId,
  requiredText,
  text,
  timeOfDay,
} from "./common";

const withId = <T extends z.ZodRawShape>(shape: z.ZodObject<T>) =>
  shape.extend({ id: z.string() });

export const recordIdParamSchema = z.object({ id: recordId });
export const recordDateParamSchema = z.object({ date: isoDate });
export const itemIdParamSchema = z.object({
  itemId: z.string().trim().min(1).max(200),
});
export const articleIdParamSchema = z.object({
  articleId: z.string().trim().min(1).max(120),
});

export const appointmentInputSchema = z.object({
  type: z.enum(APPOINTMENT_TYPES),
  date: isoDate,
  time: timeOfDay,
  doctor: text(120).default(""),
  location: text(200).default(""),
  notes: text(2000).default(""),
  done: z.boolean().default(false),
});
export type AppointmentInput = z.infer<typeof appointmentInputSchema>;
export const appointmentSchema = z.object({
  id: z.string(),
  type: z.enum(APPOINTMENT_TYPES),
  date: z.string(),
  time: z.string(),
  doctor: z.string(),
  location: z.string(),
  notes: z.string(),
  done: z.boolean(),
});
export type Appointment = z.infer<typeof appointmentSchema>;

export const medicineInputSchema = z.object({
  name: requiredText("Medicine name", 120),
  dose: text(120).default(""),
  times: z
    .array(timeOfDay)
    .max(12, "Add up to 12 times a day")
    .transform((times) => [...new Set(times)].sort()),
  reminders: z.boolean().default(true),
});
export type MedicineInput = z.infer<typeof medicineInputSchema>;
export const medicineSchema = z.object({
  id: z.string(),
  name: z.string(),
  dose: z.string(),
  times: z.array(z.string()),
  reminders: z.boolean(),
});
export type Medicine = z.infer<typeof medicineSchema>;

export const doseDayInputSchema = z.object({
  taken: z.array(z.string().min(1).max(100)).max(200),
});
export type DoseDayInput = z.infer<typeof doseDayInputSchema>;

export const weightInputSchema = z.object({
  date: isoDate,
  kg: z.number().positive("Weight must be above 0").max(400),
});
export type WeightInput = z.infer<typeof weightInputSchema>;
export const weightEntrySchema = withId(weightInputSchema);
export type WeightEntry = z.infer<typeof weightEntrySchema>;

export const pressureInputSchema = z.object({
  date: isoDate,
  time: timeOfDay,
  systolic: z.number().int().min(40).max(300),
  diastolic: z.number().int().min(20).max(200),
  pulse: z.number().int().min(20).max(250).nullable().default(null),
});
export type PressureInput = z.infer<typeof pressureInputSchema>;
export const pressureEntrySchema = z.object({
  id: z.string(),
  date: z.string(),
  time: z.string(),
  systolic: z.number().int(),
  diastolic: z.number().int(),
  pulse: z.number().int().nullable(),
});
export type PressureEntry = z.infer<typeof pressureEntrySchema>;

export const symptomEntryInputSchema = z.object({
  date: isoDate,
  time: timeOfDay,
  symptoms: z
    .array(z.string().trim().min(1).max(64))
    .min(1, "Pick at least one symptom")
    .max(30),
  severity: z.enum(SEVERITIES),
  note: text(2000).default(""),
});
export type SymptomEntryInput = z.infer<typeof symptomEntryInputSchema>;
export const symptomEntrySchema = z.object({
  id: z.string(),
  date: z.string(),
  time: z.string(),
  symptoms: z.array(z.string()),
  severity: z.enum(SEVERITIES),
  note: z.string(),
});
export type SymptomEntry = z.infer<typeof symptomEntrySchema>;

export const noteInputSchema = z.object({
  text: z.string().max(5000, "Notes can be up to 5000 characters"),
});
export type NoteInput = z.infer<typeof noteInputSchema>;

export const kickSessionInputSchema = z
  .object({
    startedAt: isoDateTime,
    endedAt: isoDateTime,
    count: z.number().int().min(1).max(1000),
  })
  .refine((value) => value.endedAt >= value.startedAt, {
    message: "A session can't end before it starts",
    path: ["endedAt"],
  });
export type KickSessionInput = z.infer<typeof kickSessionInputSchema>;
export const kickSessionSchema = z.object({
  id: z.string(),
  startedAt: z.string(),
  endedAt: z.string(),
  count: z.number().int(),
});
export type KickSession = z.infer<typeof kickSessionSchema>;

const breastFeedSchema = z.object({
  kind: z.literal("breast"),
  date: isoDate,
  time: timeOfDay,
  side: z.enum(BREAST_SIDES),
  minutes: z.number().int().min(0).max(240),
});
const bottleFeedSchema = z.object({
  kind: z.literal("bottle"),
  date: isoDate,
  time: timeOfDay,
  ml: z.number().int().min(1).max(1000),
});
export const feedInputSchema = z.discriminatedUnion("kind", [
  breastFeedSchema,
  bottleFeedSchema,
]);
export type FeedInput = z.infer<typeof feedInputSchema>;
export const feedSchema = z.discriminatedUnion("kind", [
  withId(breastFeedSchema),
  withId(bottleFeedSchema),
]);
export type Feed = z.infer<typeof feedSchema>;

export const diaperInputSchema = z.object({
  date: isoDate,
  time: timeOfDay,
  kind: z.enum(DIAPER_KINDS),
});
export type DiaperInput = z.infer<typeof diaperInputSchema>;
export const diaperChangeSchema = withId(diaperInputSchema);
export type DiaperChange = z.infer<typeof diaperChangeSchema>;

export const babyWeightInputSchema = z.object({
  date: isoDate,
  grams: z.number().int().min(200).max(30000),
});
export type BabyWeightInput = z.infer<typeof babyWeightInputSchema>;
export const babyWeightSchema = withId(babyWeightInputSchema);
export type BabyWeight = z.infer<typeof babyWeightSchema>;

export const recordsSnapshotSchema = z.object({
  appointments: z.array(appointmentSchema),
  medicines: z.array(medicineSchema),
  medicineDoses: z.record(z.string(), z.array(z.string())),
  weights: z.array(weightEntrySchema),
  pressures: z.array(pressureEntrySchema),
  symptomEntries: z.array(symptomEntrySchema),
  notes: z.record(z.string(), z.string()),
  kickSessions: z.array(kickSessionSchema),
  feeds: z.array(feedSchema),
  diapers: z.array(diaperChangeSchema),
  babyWeights: z.array(babyWeightSchema),
  checklistTicks: z.array(z.string()),
  bookmarks: z.array(z.string()),
});
export type RecordsSnapshot = z.infer<typeof recordsSnapshotSchema>;
