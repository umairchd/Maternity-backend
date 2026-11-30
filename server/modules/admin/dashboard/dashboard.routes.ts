import { Router } from "express";
import { asyncHandler } from "../../../middlewares/asyncHandler";
import { getDashboardStats } from "./dashboard.controller";

const router = Router();

router.get("/dashboard", asyncHandler(getDashboardStats));

export default router;
