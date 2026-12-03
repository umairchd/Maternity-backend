import type { Article as ArticleRow, Prisma } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import { toDbDate } from "../../../utils/dbDate";
import {
  pageArgs,
  paginationMeta,
  type Paginated,
} from "../../../utils/pagination";
import { deleteStoredFile } from "../../../utils/storage";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { toArticle } from "../../shared/content/content.mappers";
import type { ArticleStatus } from "../../../../shared/constants";
import type {
  AdminArticle,
  AdminArticleSummary,
  ArticleInput,
  ArticleStatusInput,
  ListArticlesQuery,
} from "./article.validators";
import {
  missingReviewerFields,
  REVIEWER_INCOMPLETE,
} from "./article.validators";

type ArticleWithMeta = ArticleRow & {
  category: { title: string };
  _count: { bookmarks: number };
};

const withMeta = {
  category: { select: { title: true } },
  _count: { select: { bookmarks: true } },
} as const;

function toAdminArticle(row: ArticleWithMeta): AdminArticle {
  return {
    ...toArticle(row),
    status: row.status as ArticleStatus,
    categoryTitle: row.category.title,
    bookmarks: row._count.bookmarks,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toSummary(row: ArticleWithMeta): AdminArticleSummary {
  const { sections: _sections, ...summary } = toAdminArticle(row);
  return summary;
}

function toData(
  input: Partial<ArticleInput>
): Prisma.ArticleUncheckedUpdateInput {
  return {
    categoryId: input.categoryId,
    title: input.title,
    summary: input.summary,
    imageUrl: input.imageUrl,
    readMinutes: input.readMinutes,
    ...(input.weeks !== undefined
      ? { weekFrom: input.weeks?.[0] ?? null, weekTo: input.weeks?.[1] ?? null }
      : {}),
    ...(input.reviewer
      ? {
          reviewerName: input.reviewer.name,
          reviewerQualification: input.reviewer.qualification,
        }
      : {}),
    reviewedOn:
      input.reviewedOn === undefined
        ? undefined
        : input.reviewedOn
          ? toDbDate(input.reviewedOn)
          : null,
    sections: input.sections,
  };
}

function assertReviewer(
  reviewer: { name: string; qualification: string },
  reviewedOn: string | null
): void {
  const missing = missingReviewerFields(reviewer, reviewedOn);
  if (missing.length > 0) {
    throw new ApiError(
      422,
      REVIEWER_INCOMPLETE,
      missing.map((field) => ({ field, message: REVIEWER_INCOMPLETE }))
    );
  }
}

async function assertCategory(categoryId: string | undefined): Promise<void> {
  if (!categoryId) return;
  const category = await prisma.articleCategory.findUnique({
    where: { id: categoryId },
  });
  if (!category) {
    throw new ApiError(422, "Choose a category", [
      { field: "categoryId", message: "Choose a category" },
    ]);
  }
}

export async function listArticles(
  query: ListArticlesQuery
): Promise<Paginated<AdminArticleSummary>> {
  const where: Prisma.ArticleWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.afterBirth !== undefined
      ? { category: { afterBirth: query.afterBirth } }
      : {}),
    ...(query.q ? { title: { contains: query.q, mode: "insensitive" } } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: withMeta,
      orderBy: [{ updatedAt: "desc" }],
      ...pageArgs(query),
    }),
    prisma.article.count({ where }),
  ]);
  return {
    items: rows.map(toSummary),
    pagination: paginationMeta(query, total),
  };
}

export async function getArticle(id: string): Promise<AdminArticle> {
  const row = await prisma.article.findUnique({
    where: { id },
    include: withMeta,
  });
  if (!row) throw new ApiError(404, "Article not found");
  return toAdminArticle(row);
}

export async function createArticle(
  actor: AuditActor,
  input: ArticleInput
): Promise<AdminArticle> {
  await assertCategory(input.categoryId);
  assertReviewer(input.reviewer, input.reviewedOn);
  const row = await prisma.article.create({
    data: {
      ...(toData(input) as Prisma.ArticleUncheckedCreateInput),
      status: "draft",
    },
    include: withMeta,
  });
  const after = toAdminArticle(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.articleCreated,
    entityType: "article",
    entityId: row.id,
    after,
  });
  return after;
}

export async function updateArticle(
  actor: AuditActor,
  id: string,
  input: Partial<ArticleInput>
): Promise<AdminArticle> {
  const before = await getArticle(id);
  await assertCategory(input.categoryId);
  assertReviewer(
    input.reviewer ?? before.reviewer,
    input.reviewedOn === undefined ? before.reviewedOn : input.reviewedOn
  );
  const row = await prisma.article.update({
    where: { id },
    data: toData(input),
    include: withMeta,
  });
  if (
    before.imageUrl &&
    input.imageUrl !== undefined &&
    before.imageUrl !== input.imageUrl
  ) {
    await deleteStoredFile(before.imageUrl);
  }
  const after = toAdminArticle(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.articleUpdated,
    entityType: "article",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function changeArticleStatus(
  actor: AuditActor,
  id: string,
  input: ArticleStatusInput
): Promise<AdminArticle> {
  const before = await getArticle(id);
  if (input.status === "draft" && before.publishedAt) {
    throw new ApiError(
      409,
      "A published article can be hidden, not moved back to draft"
    );
  }
  if (input.status === "published" && before.sections.length === 0) {
    throw new ApiError(422, "Add at least one section before publishing");
  }
  const row = await prisma.article.update({
    where: { id },
    data: {
      status: input.status,
      ...(input.status === "published" && !before.publishedAt
        ? { publishedAt: new Date() }
        : {}),
    },
    include: withMeta,
  });
  const after = toAdminArticle(row);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.articleStatusChanged,
    entityType: "article",
    entityId: id,
    before: { status: before.status },
    after: { status: after.status },
  });
  return after;
}

export async function deleteArticle(
  actor: AuditActor,
  id: string
): Promise<void> {
  const before = await getArticle(id);
  if (before.publishedAt) {
    throw new ApiError(
      409,
      "Published articles can't be deleted. Hide it instead."
    );
  }
  await prisma.article.delete({ where: { id } });
  await deleteStoredFile(before.imageUrl);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.articleDeleted,
    entityType: "article",
    entityId: id,
    before,
  });
}
