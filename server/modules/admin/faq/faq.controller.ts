import type { Request, Response } from "express";
import { ApiResponse } from "../../../utils/ApiResponse";
import { auditActor } from "../../shared/audit/audit.service";
import type { FaqInput, ReorderInput } from "./faq.validators";
import {
  createFaq,
  deleteFaq,
  listFaqs,
  reorderFaqs,
  updateFaq,
} from "./faq.service";

export async function getFaqs(_req: Request, res: Response): Promise<void> {
  res.status(200).json(new ApiResponse(200, await listFaqs(), "FAQs"));
}

export async function postFaq(req: Request, res: Response): Promise<void> {
  const faq = await createFaq(auditActor(req), req.body as FaqInput);
  res.status(201).json(new ApiResponse(201, faq, "FAQ added"));
}

export async function patchFaq(req: Request, res: Response): Promise<void> {
  const faq = await updateFaq(
    auditActor(req),
    req.params.id as string,
    req.body as FaqInput
  );
  res.status(200).json(new ApiResponse(200, faq, "FAQ saved"));
}

export async function removeFaq(req: Request, res: Response): Promise<void> {
  await deleteFaq(auditActor(req), req.params.id as string);
  res.status(200).json(new ApiResponse(200, null, "FAQ deleted"));
}

export async function putFaqOrder(req: Request, res: Response): Promise<void> {
  const faqs = await reorderFaqs(auditActor(req), req.body as ReorderInput);
  res.status(200).json(new ApiResponse(200, faqs, "FAQs reordered"));
}
