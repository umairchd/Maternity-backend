import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type {
  CreateCategoryInput,
  ReorderInput,
  UpdateCategoryInput,
} from "./articleCategory.validators";
import {
  createCategory,
  deleteCategory,
  listCategories,
  reorderCategories,
  updateCategory,
} from "./articleCategory.service";

export async function getCategories(
  _req: Request,
  res: Response
): Promise<void> {
  res
    .status(200)
    .json(new ApiResponse(200, await listCategories(), "Categories"));
}

export async function postCategory(req: Request, res: Response): Promise<void> {
  const category = await createCategory(
    auditActor(req),
    req.body as CreateCategoryInput
  );
  res.status(201).json(new ApiResponse(201, category, "Category created"));
}

export async function patchCategory(
  req: Request,
  res: Response
): Promise<void> {
  const category = await updateCategory(
    auditActor(req),
    req.params.id as string,
    req.body as UpdateCategoryInput
  );
  res.status(200).json(new ApiResponse(200, category, "Category updated"));
}

export async function removeCategory(
  req: Request,
  res: Response
): Promise<void> {
  await deleteCategory(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "Category deleted"));
}

export async function putCategoryOrder(
  req: Request,
  res: Response
): Promise<void> {
  const categories = await reorderCategories(
    auditActor(req),
    req.body as ReorderInput
  );
  res
    .status(200)
    .json(new ApiResponse(200, categories, "Categories reordered"));
}
