import type { Doctor, Prisma } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  pageArgs,
  paginationMeta,
  type Paginated,
} from "../../../utils/pagination";
import { deleteStoredFile } from "../../../utils/storage";
import {
  AUDIT_ACTIONS,
  recordAudit,
  type AuditActor,
} from "../../shared/audit/audit.service";
import { toDoctor } from "../../shared/content/content.mappers";
import type {
  AdminDoctor,
  DoctorInput,
  DoctorStatusInput,
  ListDoctorsQuery,
} from "./doctor.validators";

const toAdminDoctor = (row: Doctor): AdminDoctor => ({
  ...toDoctor(row),
  active: row.active,
  updatedAt: row.updatedAt.toISOString(),
});

export async function listDoctors(
  query: ListDoctorsQuery
): Promise<Paginated<AdminDoctor>> {
  const where: Prisma.DoctorWhereInput = {
    ...(query.active !== undefined ? { active: query.active } : {}),
    ...(query.city
      ? { city: { equals: query.city, mode: "insensitive" } }
      : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" } },
            { specialty: { contains: query.q, mode: "insensitive" } },
            { clinic: { contains: query.q, mode: "insensitive" } },
            { city: { contains: query.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.doctor.findMany({
      where,
      orderBy: [{ active: "desc" }, { name: "asc" }],
      ...pageArgs(query),
    }),
    prisma.doctor.count({ where }),
  ]);
  return {
    items: rows.map(toAdminDoctor),
    pagination: paginationMeta(query, total),
  };
}

export async function getDoctor(id: string): Promise<AdminDoctor> {
  const row = await prisma.doctor.findUnique({ where: { id } });
  if (!row) throw new ApiError(404, "Doctor not found");
  return toAdminDoctor(row);
}

export async function createDoctor(
  actor: AuditActor,
  input: DoctorInput
): Promise<AdminDoctor> {
  const after = toAdminDoctor(await prisma.doctor.create({ data: input }));
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.doctorCreated,
    entityType: "doctor",
    entityId: after.id,
    after,
  });
  return after;
}

export async function updateDoctor(
  actor: AuditActor,
  id: string,
  input: Partial<DoctorInput>
): Promise<AdminDoctor> {
  const before = await getDoctor(id);
  const after = toAdminDoctor(
    await prisma.doctor.update({ where: { id }, data: input })
  );
  if (
    before.photoUrl &&
    input.photoUrl !== undefined &&
    before.photoUrl !== input.photoUrl
  ) {
    await deleteStoredFile(before.photoUrl);
  }
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.doctorUpdated,
    entityType: "doctor",
    entityId: id,
    before,
    after,
  });
  return after;
}

export async function setDoctorStatus(
  actor: AuditActor,
  id: string,
  input: DoctorStatusInput
): Promise<AdminDoctor> {
  const before = await getDoctor(id);
  const after = toAdminDoctor(
    await prisma.doctor.update({
      where: { id },
      data: { active: input.active },
    })
  );
  await recordAudit(actor, {
    action: AUDIT_ACTIONS.doctorStatusChanged,
    entityType: "doctor",
    entityId: id,
    before: { active: before.active },
    after: { active: after.active },
  });
  return after;
}
