import { Router } from "express";
import { authenticate, isAdmin, isMember } from "../middlewares/auth";

import healthRoutes from "../modules/shared/health/health.routes";
import cronRoutes from "../modules/shared/cron/cron.routes";
import authRoutes from "../modules/shared/auth/auth.routes";
import contentRoutes from "../modules/shared/content/content.routes";

import profileRoutes from "../modules/member/profile/profile.routes";
import deviceRoutes from "../modules/member/devices/devices.routes";
import recordRoutes from "../modules/member/records/records.routes";

import dashboardRoutes from "../modules/admin/dashboard/dashboard.routes";
import memberRoutes from "../modules/admin/member/member.routes";
import weekRoutes from "../modules/admin/week/week.routes";
import articleCategoryRoutes from "../modules/admin/articleCategory/articleCategory.routes";
import articleRoutes from "../modules/admin/article/article.routes";
import faqRoutes from "../modules/admin/faq/faq.routes";
import tipRoutes from "../modules/admin/tip/tip.routes";
import checklistRoutes from "../modules/admin/checklist/checklist.routes";
import symptomRoutes from "../modules/admin/symptom/symptom.routes";
import warningSignRoutes from "../modules/admin/warningSign/warningSign.routes";
import doctorRoutes from "../modules/admin/doctor/doctor.routes";
import announcementRoutes from "../modules/admin/announcement/announcement.routes";
import settingsRoutes from "../modules/admin/settings/settings.routes";
import uploadRoutes from "../modules/admin/upload/upload.routes";

const router = Router();

const member = Router();
member.use(authenticate, isMember);
member.use(profileRoutes);
member.use(deviceRoutes);
member.use(recordRoutes);

const admin = Router();
admin.use(authenticate, isAdmin);
admin.use(dashboardRoutes);
admin.use(memberRoutes);
admin.use(weekRoutes);
admin.use(articleCategoryRoutes);
admin.use(articleRoutes);
admin.use(faqRoutes);
admin.use(tipRoutes);
admin.use(checklistRoutes);
admin.use(symptomRoutes);
admin.use(warningSignRoutes);
admin.use(doctorRoutes);
admin.use(announcementRoutes);
admin.use(settingsRoutes);
admin.use(uploadRoutes);

router.use(healthRoutes);
router.use(cronRoutes);
router.use("/auth", authRoutes);
router.use("/content", contentRoutes);
router.use("/me", member);
router.use("/admin", admin);

export default router;
