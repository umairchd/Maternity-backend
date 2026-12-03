import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import type { LegalDocId } from "../../../../shared/constants";
import type { DoctorsQuery } from "./content.validators";
import {
  getLegalDoc,
  getPublishedArticle,
  getPublishedWeek,
  getPublicSupportContact,
  listActiveDoctors,
  listActiveSymptoms,
  listActiveTips,
  listArticleCategories,
  listFaqs,
  listPublishedArticles,
  listPublishedChecklists,
  listPublishedWeeks,
  listWarningSigns,
} from "./content.service";

function send<T>(res: Response, data: T, message: string): void {
  res.set("Cache-Control", "no-cache");
  res.status(200).json(new ApiResponse(200, data, message));
}

export async function getWeeks(_req: Request, res: Response): Promise<void> {
  send(res, await listPublishedWeeks(), "Weeks");
}

export async function getWeek(req: Request, res: Response): Promise<void> {
  const { week } = req.params as unknown as { week: number };
  send(res, await getPublishedWeek(week), "Week");
}

export async function getTips(_req: Request, res: Response): Promise<void> {
  send(res, await listActiveTips(), "Tips");
}

export async function getArticleCategories(
  _req: Request,
  res: Response
): Promise<void> {
  send(res, await listArticleCategories(), "Article categories");
}

export async function getArticles(_req: Request, res: Response): Promise<void> {
  send(res, await listPublishedArticles(), "Articles");
}

export async function getArticle(req: Request, res: Response): Promise<void> {
  send(res, await getPublishedArticle(req.params.id as string), "Article");
}

export async function getFaqs(_req: Request, res: Response): Promise<void> {
  send(res, await listFaqs(), "FAQs");
}

export async function getWarningSigns(
  _req: Request,
  res: Response
): Promise<void> {
  send(res, await listWarningSigns(), "Warning signs");
}

export async function getChecklists(
  _req: Request,
  res: Response
): Promise<void> {
  send(res, await listPublishedChecklists(), "Checklists");
}

export async function getSymptoms(_req: Request, res: Response): Promise<void> {
  send(res, await listActiveSymptoms(), "Symptoms");
}

export async function getDoctors(req: Request, res: Response): Promise<void> {
  send(res, await listActiveDoctors(req.query as DoctorsQuery), "Doctors");
}

export async function getLegal(req: Request, res: Response): Promise<void> {
  const { id } = req.params as { id: LegalDocId };
  send(res, await getLegalDoc(id), "Document");
}

export async function getSupport(_req: Request, res: Response): Promise<void> {
  send(res, await getPublicSupportContact(), "Support contact");
}
