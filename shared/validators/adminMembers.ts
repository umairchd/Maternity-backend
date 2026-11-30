import { z } from "zod";
import { MEMBER_STAGES, USER_STATUSES } from "../constants";
import { pageQuerySchema } from "./common";

export const memberSummarySchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  email: z.string(),
  status: z.enum(USER_STATUSES),
  stage: z.enum(MEMBER_STAGES),
  dueDate: z.string().nullable(),
  babyBirthDate: z.string().nullable(),
  createdAt: z.string(),
});
export type MemberSummary = z.infer<typeof memberSummarySchema>;

export const memberDetailSchema = memberSummarySchema.extend({
  phone: z.string().nullable(),
  photoUrl: z.string().nullable(),
  babyName: z.string().nullable(),
  consentAcceptedAt: z.string().nullable(),
  lastActiveAt: z.string().nullable(),
  devices: z.number().int(),
});
export type MemberDetail = z.infer<typeof memberDetailSchema>;

export const listMembersQuerySchema = pageQuerySchema.extend({
  q: z.string().trim().max(120).optional(),
  status: z.enum(USER_STATUSES).optional(),
  stage: z.enum(MEMBER_STAGES).optional(),
});
export type ListMembersQuery = z.infer<typeof listMembersQuerySchema>;

export const updateMemberStatusSchema = z.object({
  status: z.enum(USER_STATUSES),
});
export type UpdateMemberStatusInput = z.infer<typeof updateMemberStatusSchema>;

export const dashboardSchema = z.object({
  totals: z.object({
    members: z.number().int(),
    newThisWeek: z.number().int(),
    pregnancy: z.number().int(),
    postpartum: z.number().int(),
  }),
  signupsByWeek: z.array(
    z.object({ weekStart: z.string(), count: z.number().int() })
  ),
  newestMembers: z.array(memberSummarySchema),
});
export type Dashboard = z.infer<typeof dashboardSchema>;
