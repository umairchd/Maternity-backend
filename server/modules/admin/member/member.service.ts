import type { Prisma } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import { isoOrNull } from "../../../utils/dbDate";
import {
  pageArgs,
  paginationMeta,
  type Paginated,
} from "../../../utils/pagination";
import { revokeAllForUser } from "../../../utils/refreshTokens";
import { deleteStoredFile } from "../../../utils/storage";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import type { MemberStage } from "../../../../shared/constants";
import { memberSummarySelect, toMemberSummary } from "./member.mapper";
import type {
  ListMembersQuery,
  MemberDetail,
  MemberSummary,
  UpdateMemberStatusInput,
} from "./member.validators";

const STAGE_FILTERS: Record<MemberStage, Prisma.UserWhereInput> = {
  setup: { dueDate: null, baby: { is: null } },
  pregnancy: { dueDate: { not: null }, baby: { is: null } },
  postpartum: { baby: { isNot: null } },
};

export async function listMembers(
  query: ListMembersQuery
): Promise<Paginated<MemberSummary>> {
  const where: Prisma.UserWhereInput = {
    role: "member",
    ...(query.status ? { status: query.status } : {}),
    ...(query.stage ? STAGE_FILTERS[query.stage] : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { email: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: memberSummarySelect,
      ...pageArgs(query),
    }),
    prisma.user.count({ where }),
  ]);
  return {
    items: rows.map(toMemberSummary),
    pagination: paginationMeta(query, total),
  };
}

async function findMember(id: string) {
  const row = await prisma.user.findFirst({
    where: { id, role: "member" },
    select: {
      ...memberSummarySelect,
      phone: true,
      photoUrl: true,
      consentAcceptedAt: true,
      lastActiveAt: true,
      baby: { select: { birthDate: true, name: true, photoUrl: true } },
      _count: { select: { devices: true } },
    },
  });
  if (!row) throw new ApiError(404, "Member not found");
  return row;
}

export async function getMemberDetail(id: string): Promise<MemberDetail> {
  const row = await findMember(id);
  return {
    ...toMemberSummary(row),
    phone: row.phone,
    photoUrl: row.photoUrl,
    babyName: row.baby?.name ?? null,
    consentAcceptedAt: isoOrNull(row.consentAcceptedAt),
    lastActiveAt: isoOrNull(row.lastActiveAt),
    devices: row._count.devices,
  };
}

export async function updateMemberStatus(
  actor: AuditActor,
  id: string,
  input: UpdateMemberStatusInput
): Promise<MemberDetail> {
  const member = await findMember(id);
  if (member.status !== input.status) {
    await prisma.user.update({ where: { id }, data: { status: input.status } });
    if (input.status === "blocked") await revokeAllForUser(id);
    await recordAudit(actor, {
      action: AUDIT_ACTIONS.memberStatusChanged,
      entityType: "member",
      entityId: id,
      before: { status: member.status },
      after: { status: input.status },
    });
  }
  return getMemberDetail(id);
}

export async function deleteMember(
  actor: AuditActor,
  id: string
): Promise<void> {
  const member = await findMember(id);
  await prisma.user.delete({ where: { id } });
  await Promise.all([
    deleteStoredFile(member.photoUrl),
    deleteStoredFile(member.baby?.photoUrl ?? null),
  ]);
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.memberDeleted,
    entityType: "member",
    entityId: id,
    metadata: { status: member.status },
  });
}
