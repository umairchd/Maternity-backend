import { z } from "zod";
import { CHECKLIST_ICONS, WARNING_ICONS, WARNING_STAGES } from "../constants";
import { requiredText, text } from "./common";
import { checklistSchema, faqSchema, warningSignSchema } from "./content";

export const faqInputSchema = z.object({
  question: requiredText("Question", 300, 3),
  answer: requiredText("Answer", 4000),
});
export type FaqInput = z.infer<typeof faqInputSchema>;

export const adminFaqSchema = faqSchema.extend({
  position: z.number().int(),
  updatedAt: z.string(),
});
export type AdminFaq = z.infer<typeof adminFaqSchema>;

export const tipInputSchema = z.object({
  text: requiredText("Tip", 300, 3),
  active: z.boolean().default(true),
});
export type TipInput = z.infer<typeof tipInputSchema>;

export const adminTipSchema = z.object({
  id: z.string(),
  text: z.string(),
  active: z.boolean(),
  position: z.number().int(),
  updatedAt: z.string(),
});
export type AdminTip = z.infer<typeof adminTipSchema>;

export const checklistInputSchema = z.object({
  title: requiredText("Title", 80),
  description: text(240),
  icon: z.enum(CHECKLIST_ICONS),
  published: z.boolean().default(true),
  groups: z
    .array(
      z.object({
        title: requiredText("Group title", 80),
        items: z
          .array(
            z.object({
              id: z.string().trim().max(200).optional(),
              label: requiredText("Item", 160),
            })
          )
          .min(1, "Each group needs at least one item")
          .max(100),
      })
    )
    .min(1, "Add at least one group")
    .max(20),
});
export type ChecklistInput = z.infer<typeof checklistInputSchema>;

export const adminChecklistSchema = checklistSchema.extend({
  published: z.boolean(),
  position: z.number().int(),
  updatedAt: z.string(),
});
export type AdminChecklist = z.infer<typeof adminChecklistSchema>;

export const symptomInputSchema = z.object({
  label: requiredText("Symptom", 60),
  active: z.boolean().default(true),
});
export type SymptomInput = z.infer<typeof symptomInputSchema>;

export const adminSymptomSchema = z.object({
  id: z.string(),
  label: z.string(),
  active: z.boolean(),
  position: z.number().int(),
});
export type AdminSymptom = z.infer<typeof adminSymptomSchema>;

export const warningSignInputSchema = z.object({
  stage: z.enum(WARNING_STAGES),
  title: requiredText("Title", 120),
  detail: text(400),
  icon: z.enum(WARNING_ICONS),
});
export type WarningSignInput = z.infer<typeof warningSignInputSchema>;

export const warningSignsQuerySchema = z.object({
  stage: z.enum(WARNING_STAGES).optional(),
});
export type WarningSignsQuery = z.infer<typeof warningSignsQuerySchema>;

export const reorderWarningSignsSchema = z.object({
  stage: z.enum(WARNING_STAGES),
  ids: z.array(z.string().min(1)).min(1).max(200),
});
export type ReorderWarningSignsInput = z.infer<
  typeof reorderWarningSignsSchema
>;

export const adminWarningSignSchema = warningSignSchema.extend({
  position: z.number().int(),
});
export type AdminWarningSign = z.infer<typeof adminWarningSignSchema>;
