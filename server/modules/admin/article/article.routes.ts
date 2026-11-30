import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody, validateQuery } from "../../../middlewares/validator";
import {
  articleInputSchema,
  articleStatusSchema,
  listArticlesQuerySchema,
} from "./article.validators";
import {
  getArticleDetail,
  getArticles,
  patchArticle,
  patchArticleStatus,
  postArticle,
  removeArticle,
} from "./article.controller";

const router = Router();

router.get(
  "/articles",
  validateQuery(listArticlesQuerySchema),
  asyncHandler(getArticles)
);
router.post(
  "/articles",
  validateBody(articleInputSchema),
  asyncHandler(postArticle)
);
router.get("/articles/:id", asyncHandler(getArticleDetail));
router.patch(
  "/articles/:id",
  validateBody(articleInputSchema.partial()),
  asyncHandler(patchArticle)
);
router.patch(
  "/articles/:id/status",
  validateBody(articleStatusSchema),
  asyncHandler(patchArticleStatus)
);
router.delete("/articles/:id", asyncHandler(removeArticle));

export default router;
