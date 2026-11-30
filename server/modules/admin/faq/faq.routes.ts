import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody } from "../../../middlewares/validator";
import { faqInputSchema, reorderSchema } from "./faq.validators";
import {
  getFaqs,
  patchFaq,
  postFaq,
  putFaqOrder,
  removeFaq,
} from "./faq.controller";

const router = Router();

router.get("/faqs", asyncHandler(getFaqs));
router.post("/faqs", validateBody(faqInputSchema), asyncHandler(postFaq));
router.put(
  "/faqs/order",
  validateBody(reorderSchema),
  asyncHandler(putFaqOrder)
);
router.patch("/faqs/:id", validateBody(faqInputSchema), asyncHandler(patchFaq));
router.delete("/faqs/:id", asyncHandler(removeFaq));

export default router;
