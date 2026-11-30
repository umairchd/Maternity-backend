import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type {
  ArticleInput,
  ArticleStatusInput,
  ListArticlesQuery,
} from "./article.validators";
import {
  changeArticleStatus,
  createArticle,
  deleteArticle,
  getArticle,
  listArticles,
  updateArticle,
} from "./article.service";

export async function getArticles(req: Request, res: Response): Promise<void> {
  const { items, pagination } = await listArticles(
    req.query as unknown as ListArticlesQuery
  );
  res.status(200).json(new ApiResponse(200, items, "Articles", pagination));
}

export async function getArticleDetail(
  req: Request,
  res: Response
): Promise<void> {
  res
    .status(200)
    .json(
      new ApiResponse(200, await getArticle(req.params.id as string), "Article")
    );
}

export async function postArticle(req: Request, res: Response): Promise<void> {
  const article = await createArticle(
    auditActor(req),
    req.body as ArticleInput
  );
  res.status(201).json(new ApiResponse(201, article, "Article saved as draft"));
}

export async function patchArticle(req: Request, res: Response): Promise<void> {
  const article = await updateArticle(
    auditActor(req),
    req.params.id as string,
    req.body as Partial<ArticleInput>
  );
  res.status(200).json(new ApiResponse(200, article, "Article saved"));
}

export async function patchArticleStatus(
  req: Request,
  res: Response
): Promise<void> {
  const article = await changeArticleStatus(
    auditActor(req),
    req.params.id as string,
    req.body as ArticleStatusInput
  );
  res.status(200).json(new ApiResponse(200, article, "Article status updated"));
}

export async function removeArticle(
  req: Request,
  res: Response
): Promise<void> {
  await deleteArticle(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "Article deleted"));
}
