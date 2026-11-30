import { z } from "zod";
import { LEGAL_DOC_IDS, UPLOAD_FOLDERS } from "../constants";
import { requiredText, text } from "./common";
import { supportContactSchema } from "./content";

export const updateLegalDocSchema = z.object({
  title: requiredText("Title", 80),
  body: requiredText("Text", 50_000),
});
export type UpdateLegalDocInput = z.infer<typeof updateLegalDocSchema>;

export const updateSupportSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: text(32)
    .nullable()
    .transform((value) => value || null),
});
export type UpdateSupportInput = z.infer<typeof updateSupportSchema>;

export const adminLegalDocSchema = z.object({
  id: z.enum(LEGAL_DOC_IDS),
  title: z.string(),
  body: z.string(),
  updatedAt: z.string(),
});
export type AdminLegalDoc = z.infer<typeof adminLegalDocSchema>;

export const adminSettingsSchema = z.object({
  legal: z.array(adminLegalDocSchema),
  support: supportContactSchema,
});
export type AdminSettings = z.infer<typeof adminSettingsSchema>;

export const uploadQuerySchema = z.object({
  folder: z.enum(UPLOAD_FOLDERS),
});
export type UploadQuery = z.infer<typeof uploadQuerySchema>;
