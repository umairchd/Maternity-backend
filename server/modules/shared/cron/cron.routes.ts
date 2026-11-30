import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { cronAuth } from "../../../middlewares/cronAuth";
import { getDailyJobs } from "./cron.controller";

const router = Router();

router.get("/cron/daily", cronAuth, asyncHandler(getDailyJobs));

export default router;
