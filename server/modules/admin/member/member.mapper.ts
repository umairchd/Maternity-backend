import type { User } from "@prisma/client";
import { fromDbDateOrNull } from "../../../utils/dbDate";
import { memberStage } from "../../../../shared/utils/pregnancy";
import type { UserStatus } from "../../../../shared/constants";
import type { MemberSummary } from "./member.validators";

export type MemberSummaryRow = Pick<
  User,
  "id" | "name" | "email" | "status" | "dueDate" | "createdAt"
> & { baby: { birthDate: Date } | null };

export const memberSummarySelect = {
  id: true,
  name: true,
  email: true,
  status: true,
  dueDate: true,
  createdAt: true,
  baby: { select: { birthDate: true } },
} as const;

export function toMemberSummary(row: MemberSummaryRow): MemberSummary {
  const dueDate = fromDbDateOrNull(row.dueDate);
  const babyBirthDate = fromDbDateOrNull(row.baby?.birthDate ?? null);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    status: row.status as UserStatus,
    stage: memberStage({ dueDate, babyBirthDate }),
    dueDate,
    babyBirthDate,
    createdAt: row.createdAt.toISOString(),
  };
}
