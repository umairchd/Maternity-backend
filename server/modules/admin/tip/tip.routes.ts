import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { validateBody } from "../../../middlewares/validator";
import { tipInputSchema } from "./tip.validators";
import { getTips, patchTip, postTip, removeTip } from "./tip.controller";

const router = Router();

router.get("/tips", asyncHandler(getTips));
router.post("/tips", validateBody(tipInputSchema), asyncHandler(postTip));
router.patch("/tips/:id", validateBody(tipInputSchema), asyncHandler(patchTip));
router.delete("/tips/:id", asyncHandler(removeTip));

export default router;
