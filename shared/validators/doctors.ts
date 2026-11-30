import { z } from "zod";
import {
  booleanQuery,
  httpUrl,
  pageQuerySchema,
  requiredText,
  text,
} from "./common";
import { doctorSchema } from "./content";

export const doctorInputSchema = z.object({
  name: requiredText("Name", 120),
  specialty: requiredText("Specialty", 80),
  qualification: text(120),
  clinic: text(160),
  address: requiredText("Address", 240),
  city: requiredText("City", 80),
  phone: requiredText("Phone", 32),
  timings: text(160),
  photoUrl: httpUrl.nullable(),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
});
export type DoctorInput = z.infer<typeof doctorInputSchema>;

export const doctorStatusSchema = z.object({ active: z.boolean() });
export type DoctorStatusInput = z.infer<typeof doctorStatusSchema>;

export const listDoctorsQuerySchema = pageQuerySchema.extend({
  q: z.string().trim().max(120).optional(),
  city: z.string().trim().max(80).optional(),
  active: booleanQuery.optional(),
});
export type ListDoctorsQuery = z.infer<typeof listDoctorsQuerySchema>;

export const adminDoctorSchema = doctorSchema.extend({
  active: z.boolean(),
  updatedAt: z.string(),
});
export type AdminDoctor = z.infer<typeof adminDoctorSchema>;
