import { z } from "zod";
import {
  MAX_EMERGENCY_CONTACTS,
  NOTIFICATION_KINDS,
  PLATFORMS,
  WEIGHT_UNITS,
} from "../constants";
import { isoDate, isoDateTime, requiredText, text } from "./common";

export const emergencyContactSchema = z.object({
  name: requiredText("Contact name", 80),
  phone: requiredText("Contact phone", 32),
});
export type EmergencyContact = z.infer<typeof emergencyContactSchema>;

export const notificationPrefsSchema = z.object({
  weekly: z.boolean(),
  appointments: z.boolean(),
  medicines: z.boolean(),
  announcements: z.boolean(),
});
export type NotificationPrefs = z.infer<typeof notificationPrefsSchema>;

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = Object.fromEntries(
  NOTIFICATION_KINDS.map((kind) => [kind, true])
) as NotificationPrefs;

export const babySchema = z.object({
  name: z.string(),
  birthDate: z.string(),
  photoUrl: z.string().nullable(),
});
export type Baby = z.infer<typeof babySchema>;

export const memberProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().nullable(),
  phone: z.string().nullable(),
  photoUrl: z.string().nullable(),
  dueDate: z.string().nullable(),
  consentAcceptedAt: z.string().nullable(),
  emergencyContacts: z.array(emergencyContactSchema),
  baby: babySchema.nullable(),
  weightUnit: z.enum(WEIGHT_UNITS),
  notificationPrefs: notificationPrefsSchema,
  createdAt: z.string(),
});
export type MemberProfile = z.infer<typeof memberProfileSchema>;

export const updateProfileSchema = z
  .object({
    name: text(80).min(1, "Name is required").nullable(),
    phone: text(32).nullable(),
    dueDate: isoDate.nullable(),
    consentAcceptedAt: isoDateTime,
    emergencyContacts: z
      .array(emergencyContactSchema)
      .max(
        MAX_EMERGENCY_CONTACTS,
        `Save up to ${MAX_EMERGENCY_CONTACTS} emergency contacts`
      ),
    weightUnit: z.enum(WEIGHT_UNITS),
    notificationPrefs: notificationPrefsSchema.partial(),
  })
  .partial();
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const saveBabySchema = z.object({
  name: requiredText("Baby's name", 60),
  birthDate: isoDate,
});
export type SaveBabyInput = z.infer<typeof saveBabySchema>;

export const registerDeviceSchema = z.object({
  platform: z.enum(PLATFORMS),
  token: z.string().trim().min(10).max(4096),
  announcements: z.boolean().default(true),
});
export type RegisterDeviceInput = z.infer<typeof registerDeviceSchema>;

export const deviceSchema = z.object({
  platform: z.enum(PLATFORMS),
  token: z.string(),
  announcements: z.boolean(),
});
export type DeviceRegistration = z.infer<typeof deviceSchema>;
