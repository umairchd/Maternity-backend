import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import { fromDbDate } from "../../../utils/dbDate";
import { legalParagraphs } from "../../../../shared/utils/slug";
import { supportContactSchema } from "../../../../shared/validators/content";
import type {
  Article,
  ArticleCategory,
  Checklist,
  Doctor,
  DoctorsQuery,
  Faq,
  LegalDoc,
  SupportContact,
  Symptom,
  Tip,
  WarningSign,
  WeekContent,
} from "./content.validators";
import type { LegalDocId } from "../../../../shared/constants";
import {
  toArticle,
  toChecklist,
  toDoctor,
  toWarningSign,
  toWeekContent,
} from "./content.mappers";

export const SUPPORT_SETTING_KEY = "support";
export const DEFAULT_SUPPORT: SupportContact = {
  email: "support@example.com",
  phone: null,
};

export async function listPublishedWeeks(): Promise<WeekContent[]> {
  const rows = await prisma.pregnancyWeek.findMany({
    where: { status: "published" },
    orderBy: { week: "asc" },
  });
  return rows.map(toWeekContent);
}

export async function getPublishedWeek(week: number): Promise<WeekContent> {
  const row = await prisma.pregnancyWeek.findFirst({
    where: { week, status: "published" },
  });
  if (!row) throw new ApiError(404, "This week isn't available yet");
  return toWeekContent(row);
}

export async function listActiveTips(): Promise<Tip[]> {
  const rows = await prisma.dailyTip.findMany({
    where: { active: true },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true, text: true },
  });
  return rows;
}

export async function listArticleCategories(): Promise<ArticleCategory[]> {
  return prisma.articleCategory.findMany({
    orderBy: [{ position: "asc" }, { title: "asc" }],
    select: { id: true, title: true, afterBirth: true },
  });
}

export async function listPublishedArticles(): Promise<Article[]> {
  const rows = await prisma.article.findMany({
    where: { status: "published" },
    orderBy: [{ category: { position: "asc" } }, { publishedAt: "asc" }],
  });
  return rows.map(toArticle);
}

export async function getPublishedArticle(id: string): Promise<Article> {
  const row = await prisma.article.findFirst({
    where: { id, status: "published" },
  });
  if (!row) throw new ApiError(404, "Article not found");
  return toArticle(row);
}

export async function listFaqs(): Promise<Faq[]> {
  return prisma.faq.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true, question: true, answer: true },
  });
}

export async function listWarningSigns(): Promise<WarningSign[]> {
  const rows = await prisma.warningSign.findMany({
    orderBy: [{ stage: "asc" }, { position: "asc" }],
  });
  return rows.map(toWarningSign);
}

export async function listPublishedChecklists(): Promise<Checklist[]> {
  const rows = await prisma.checklistTemplate.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toChecklist);
}

export async function listActiveSymptoms(): Promise<Symptom[]> {
  return prisma.symptom.findMany({
    where: { active: true },
    orderBy: [{ position: "asc" }, { label: "asc" }],
    select: { id: true, label: true },
  });
}

export async function listActiveDoctors(
  query: DoctorsQuery
): Promise<Doctor[]> {
  const search = query.q
    ? {
        OR: [
          { name: { contains: query.q, mode: "insensitive" as const } },
          { specialty: { contains: query.q, mode: "insensitive" as const } },
          { clinic: { contains: query.q, mode: "insensitive" as const } },
          { city: { contains: query.q, mode: "insensitive" as const } },
        ],
      }
    : {};
  const rows = await prisma.doctor.findMany({
    where: {
      active: true,
      ...search,
      ...(query.city
        ? { city: { equals: query.city, mode: "insensitive" as const } }
        : {}),
    },
    orderBy: [{ city: "asc" }, { name: "asc" }],
  });
  return rows.map(toDoctor);
}

export async function getLegalDoc(id: LegalDocId): Promise<LegalDoc> {
  const row = await prisma.legalDocument.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "Document not found");
  return {
    id,
    title: row.title,
    updatedOn: fromDbDate(row.updatedAt),
    paragraphs: legalParagraphs(row.body),
  };
}

export async function getSupportContact(): Promise<SupportContact> {
  const row = await prisma.appSetting.findUnique({
    where: { key: SUPPORT_SETTING_KEY },
  });
  const parsed = supportContactSchema.safeParse(row?.value);
  return parsed.success ? parsed.data : DEFAULT_SUPPORT;
}

// Reserved example domains (RFC 2606) never reach anyone.
export const isPlaceholderEmail = (email: string): boolean =>
  /@(?:[^@]+\.)?(?:example\.(?:com|net|org)|example|test|invalid|localhost)$/i.test(
    email.trim()
  );

// What the app sees: until the team sets a real address in admin, no email at all, so the app
// says support isn't available instead of opening a mail to nowhere.
export async function getPublicSupportContact(): Promise<SupportContact> {
  const contact = await getSupportContact();
  return isPlaceholderEmail(contact.email) ? { ...contact, email: "" } : contact;
}
