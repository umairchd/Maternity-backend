import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateParams, validateQuery } from "../../../middlewares/validator";
import {
  doctorsQuerySchema,
  legalDocParamSchema,
  weekParamSchema,
} from "./content.validators";
import {
  getArticle,
  getArticleCategories,
  getArticles,
  getChecklists,
  getDoctors,
  getFaqs,
  getLegal,
  getSupport,
  getSymptoms,
  getTips,
  getWarningSigns,
  getWeek,
  getWeeks,
} from "./content.controller";

const router = Router();

router.get("/weeks", asyncHandler(getWeeks));
router.get(
  "/weeks/:week",
  validateParams(weekParamSchema),
  asyncHandler(getWeek)
);
router.get("/tips", asyncHandler(getTips));
router.get("/article-categories", asyncHandler(getArticleCategories));
router.get("/articles", asyncHandler(getArticles));
router.get("/articles/:id", asyncHandler(getArticle));
router.get("/faqs", asyncHandler(getFaqs));
router.get("/warning-signs", asyncHandler(getWarningSigns));
router.get("/checklists", asyncHandler(getChecklists));
router.get("/symptoms", asyncHandler(getSymptoms));
router.get(
  "/doctors",
  validateQuery(doctorsQuerySchema),
  asyncHandler(getDoctors)
);
router.get(
  "/legal/:id",
  validateParams(legalDocParamSchema),
  asyncHandler(getLegal)
);
router.get("/support", asyncHandler(getSupport));

export default router;
