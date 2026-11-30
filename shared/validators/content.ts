import { z } from "zod";
import {
  CHECKLIST_ICONS,
  LEGAL_DOC_IDS,
  WARNING_ICONS,
  WARNING_STAGES,
} from "../constants";

export const weekContentSchema = z.object({
  week: z.number().int(),
  size: z.string().nullable(),
  imageUrl: z.string().nullable(),
  lengthCm: z.number().nullable(),
  weightG: z.number().nullable(),
  baby: z.string(),
  mother: z.string(),
  tip: z.string(),
  symptoms: z.array(z.string()),
});
export type WeekContent = z.infer<typeof weekContentSchema>;

export const weekParamSchema = z.object({
  week: z.coerce.number().int().min(1).max(42),
});

export const tipSchema = z.object({ id: z.string(), text: z.string() });
export type Tip = z.infer<typeof tipSchema>;

export const articleCategorySchema = z.object({
  id: z.string(),
  title: z.string(),
  afterBirth: z.boolean(),
});
export type ArticleCategory = z.infer<typeof articleCategorySchema>;

export const reviewerSchema = z.object({
  name: z.string(),
  qualification: z.string(),
});
export type Reviewer = z.infer<typeof reviewerSchema>;

export const articleSectionSchema = z.object({
  heading: z.string().optional(),
  paragraphs: z.array(z.string()),
});
export type ArticleSection = z.infer<typeof articleSectionSchema>;

export const articleSchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  title: z.string(),
  summary: z.string(),
  imageUrl: z.string().nullable(),
  readMinutes: z.number().int(),
  weeks: z.tuple([z.number().int(), z.number().int()]).nullable(),
  reviewer: reviewerSchema,
  reviewedOn: z.string().nullable(),
  sections: z.array(articleSectionSchema),
  publishedAt: z.string().nullable(),
});
export type Article = z.infer<typeof articleSchema>;

export const faqSchema = z.object({
  id: z.string(),
  question: z.string(),
  answer: z.string(),
});
export type Faq = z.infer<typeof faqSchema>;

export const warningSignSchema = z.object({
  id: z.string(),
  stage: z.enum(WARNING_STAGES),
  title: z.string(),
  detail: z.string(),
  icon: z.enum(WARNING_ICONS),
});
export type WarningSign = z.infer<typeof warningSignSchema>;

export const checklistItemSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export const checklistGroupSchema = z.object({
  title: z.string(),
  items: z.array(checklistItemSchema),
});
export type ChecklistGroup = z.infer<typeof checklistGroupSchema>;

export const checklistSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  icon: z.enum(CHECKLIST_ICONS),
  groups: z.array(checklistGroupSchema),
});
export type Checklist = z.infer<typeof checklistSchema>;

export const symptomSchema = z.object({ id: z.string(), label: z.string() });
export type Symptom = z.infer<typeof symptomSchema>;

export const doctorSchema = z.object({
  id: z.string(),
  name: z.string(),
  specialty: z.string(),
  qualification: z.string(),
  clinic: z.string(),
  address: z.string(),
  city: z.string(),
  phone: z.string(),
  timings: z.string(),
  photoUrl: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
});
export type Doctor = z.infer<typeof doctorSchema>;

export const doctorsQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
});
export type DoctorsQuery = z.infer<typeof doctorsQuerySchema>;

export const legalDocParamSchema = z.object({ id: z.enum(LEGAL_DOC_IDS) });

export const legalDocSchema = z.object({
  id: z.enum(LEGAL_DOC_IDS),
  title: z.string(),
  updatedOn: z.string(),
  paragraphs: z.array(z.string()),
});
export type LegalDoc = z.infer<typeof legalDocSchema>;

export const supportContactSchema = z.object({
  email: z.string(),
  phone: z.string().nullable(),
});
export type SupportContact = z.infer<typeof supportContactSchema>;
