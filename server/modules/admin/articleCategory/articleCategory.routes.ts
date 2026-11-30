import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody } from "../../../middlewares/validator";
import {
  createCategorySchema,
  reorderSchema,
  updateCategorySchema,
} from "./articleCategory.validators";
import {
  getCategories,
  patchCategory,
  postCategory,
  putCategoryOrder,
  removeCategory,
} from "./articleCategory.controller";

const router = Router();

router.get("/article-categories", asyncHandler(getCategories));
router.post(
  "/article-categories",
  validateBody(createCategorySchema),
  asyncHandler(postCategory)
);
router.put(
  "/article-categories/order",
  validateBody(reorderSchema),
  asyncHandler(putCategoryOrder)
);
router.patch(
  "/article-categories/:id",
  validateBody(updateCategorySchema),
  asyncHandler(patchCategory)
);
router.delete("/article-categories/:id", asyncHandler(removeCategory));

export default router;
