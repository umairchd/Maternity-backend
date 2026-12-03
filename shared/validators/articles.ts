import { z } from "zod";
import { ARTICLE_STATUSES } from "../constants";
import {
  booleanQuery,
  httpUrl,
  isoDate,
  pageQuerySchema,
  requiredText,
  text,
} from "./common";
import { articleSchema } from "./content";

export const adminCategorySchema = z.object({
  id: z.string(),
  title: z.string(),
  afterBirth: z.boolean(),
  position: z.number().int(),
  articleCount: z.number().int(),
});
export type AdminCategory = z.infer<typeof adminCategorySchema>;

export const createCategorySchema = z.object({
  title: requiredText("Title", 60),
  afterBirth: z.boolean().default(false),
});
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = createCategorySchema.partial();
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

const weekNumber = z.number().int().min(1).max(42);

export const articleInputSchema = z.object({
  categoryId: requiredText("Category", 60),
  title: requiredText("Title", 160, 3),
  summary: text(400),
  imageUrl: httpUrl.nullable(),
  readMinutes: z.number().int().min(1).max(60),
  weeks: z
    .tuple([weekNumber, weekNumber])
    .nullable()
    .refine((range) => !range || range[0] <= range[1], {
      message: "The first week must come before the last week",
    }),
  reviewer: z.object({
    name: text(120),
    qualification: text(160),
  }),
  reviewedOn: isoDate.nullable(),
  sections: z
    .array(
      z.object({
        heading: text(120).optional(),
        paragraphs: z
          .array(text(4000).min(1))
          .min(1, "Each section needs at least one paragraph"),
      })
    )
    .min(1, "Add at least one section")
    .max(30),
});
export type ArticleInput = z.infer<typeof articleInputSchema>;

export type ReviewerField = "reviewer.name" | "reviewer.qualification" | "reviewedOn";

// The app shows "Reviewed by" only when the name, qualification and date are all set, so
// half-filled review details are refused: fill in all three or leave all three empty.
export function missingReviewerFields(
  reviewer: { name: string; qualification: string },
  reviewedOn: string | null
): ReviewerField[] {
  const values: Record<ReviewerField, string> = {
    "reviewer.name": reviewer.name.trim(),
    "reviewer.qualification": reviewer.qualification.trim(),
    reviewedOn: reviewedOn ?? "",
  };
  const fields = Object.keys(values) as ReviewerField[];
  const filled = fields.filter((field) => values[field]).length;
  return filled === 0 || filled === fields.length
    ? []
    : fields.filter((field) => !values[field]);
}

export const REVIEWER_INCOMPLETE =
  "Fill in the reviewer's name, qualification and review date, or leave all three empty";

export const articleStatusSchema = z.object({
  status: z.enum(ARTICLE_STATUSES),
});
export type ArticleStatusInput = z.infer<typeof articleStatusSchema>;

export const listArticlesQuerySchema = pageQuerySchema.extend({
  q: z.string().trim().max(120).optional(),
  categoryId: z.string().trim().max(60).optional(),
  status: z.enum(ARTICLE_STATUSES).optional(),
  afterBirth: booleanQuery.optional(),
});
export type ListArticlesQuery = z.infer<typeof listArticlesQuerySchema>;

export const adminArticleSchema = articleSchema.extend({
  status: z.enum(ARTICLE_STATUSES),
  categoryTitle: z.string(),
  bookmarks: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type AdminArticle = z.infer<typeof adminArticleSchema>;

export const adminArticleSummarySchema = adminArticleSchema.omit({
  sections: true,
});
export type AdminArticleSummary = z.infer<typeof adminArticleSummarySchema>;
