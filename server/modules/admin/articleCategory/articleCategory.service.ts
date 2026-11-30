import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { slugify } from "../../../../shared/utils/slug";
import type {
  AdminCategory,
  CreateCategoryInput,
  ReorderInput,
  UpdateCategoryInput,
} from "./articleCategory.validators";

async function uniqueCategoryId(title: string): Promise<string> {
  const base = slugify(title) || "category";
  let candidate = base;
  for (
    let n = 2;
    await prisma.articleCategory.findUnique({ where: { id: candidate } });
    n++
  ) {
    candidate = `${base}-${n}`;
  }
  return candidate;
}

export async function listCategories(): Promise<AdminCategory[]> {
  const rows = await prisma.articleCategory.findMany({
    orderBy: [{ position: "asc" }, { title: "asc" }],
    include: { _count: { select: { articles: true } } },
  });
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    afterBirth: row.afterBirth,
    position: row.position,
    articleCount: row._count.articles,
  }));
}

async function findCategory(id: string): Promise<AdminCategory> {
  const category = (await listCategories()).find((item) => item.id === id);
  if (!category) throw new ApiError(404, "Category not found");
  return category;
}

export async function createCategory(
  actor: AuditActor,
  input: CreateCategoryInput
): Promise<AdminCategory> {
  const last = await prisma.articleCategory.aggregate({
    _max: { position: true },
  });
  const row = await prisma.articleCategory.create({
    data: {
      id: await uniqueCategoryId(input.title),
      title: input.title,
      afterBirth: input.afterBirth,
      position: (last._max.position ?? -1) + 1,
    },
  });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.categoryCreated,
    entityType: "article_category",
    entityId: row.id,
    after: row,
  });
  return findCategory(row.id);
}

export async function updateCategory(
  actor: AuditActor,
  id: string,
  input: UpdateCategoryInput
): Promise<AdminCategory> {
  const before = await findCategory(id);
  await prisma.articleCategory.update({ where: { id }, data: input });
  const after = await findCategory(id);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.categoryUpdated,
    entityType: "article_category",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function deleteCategory(
  actor: AuditActor,
  id: string
): Promise<void> {
  const before = await findCategory(id);
  if (before.articleCount > 0) {
    throw new ApiError(
      409,
      "Move this category's articles to another category before deleting it"
    );
  }
  await prisma.articleCategory.delete({ where: { id } });
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.categoryDeleted,
    entityType: "article_category",
    entityId: id,
    before,
  });
}

export async function reorderCategories(
  actor: AuditActor,
  input: ReorderInput
): Promise<AdminCategory[]> {
  const known = await prisma.articleCategory.count({
    where: { id: { in: input.ids } },
  });
  if (known !== input.ids.length)
    throw new ApiError(422, "Unknown category in the new order");
  await prisma.$transaction(
    input.ids.map((id, position) =>
      prisma.articleCategory.update({ where: { id }, data: { position } })
    )
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.categoriesReordered,
    entityType: "article_category",
    metadata: { ids: input.ids },
  });
  return listCategories();
}
