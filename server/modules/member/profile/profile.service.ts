import type { Baby, User } from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import {
  fromDbDate,
  fromDbDateOrNull,
  isoOrNull,
  toDbDate,
} from "../../../utils/dbDate";
import { deleteStoredFile, persistUpload } from "../../../utils/storage";
import { logger } from "../../../utils/logger";
import type { Request } from "express";
import { addDays, todayISO } from "../../../../shared/utils/dates";
import { dueDateRange } from "../../../../shared/utils/pregnancy";
import {
  DEFAULT_NOTIFICATION_PREFS,
  emergencyContactSchema,
  notificationPrefsSchema,
  type MemberProfile,
  type NotificationPrefs,
  type SaveBabyInput,
  type UpdateProfileInput,
} from "../../../../shared/validators/member";
import type { WeightUnit } from "../../../../shared/constants";

const DUE_DATE_SLACK_DAYS = 2;
const OLDEST_BABY_YEARS = 3;

type ProfileRow = Omit<User, "password"> & { baby: Baby | null };

function parseContacts(value: unknown): MemberProfile["emergencyContacts"] {
  const parsed = emergencyContactSchema.array().safeParse(value);
  return parsed.success ? parsed.data : [];
}

function parsePrefs(value: unknown): NotificationPrefs {
  const parsed = notificationPrefsSchema.partial().safeParse(value);
  return {
    ...DEFAULT_NOTIFICATION_PREFS,
    ...(parsed.success ? parsed.data : {}),
  };
}

export function toMemberProfile(row: ProfileRow): MemberProfile {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    photoUrl: row.photoUrl,
    dueDate: fromDbDateOrNull(row.dueDate),
    consentAcceptedAt: isoOrNull(row.consentAcceptedAt),
    emergencyContacts: parseContacts(row.emergencyContacts),
    baby: row.baby
      ? {
          name: row.baby.name,
          birthDate: fromDbDate(row.baby.birthDate),
          photoUrl: row.baby.photoUrl,
        }
      : null,
    weightUnit: row.weightUnit as WeightUnit,
    notificationPrefs: parsePrefs(row.notificationPrefs),
    createdAt: row.createdAt.toISOString(),
  };
}

async function loadProfileRow(userId: string): Promise<ProfileRow> {
  const row = await prisma.user.findUnique({
    where: { id: userId },
    omit: { password: true },
    include: { baby: true },
  });
  if (!row) throw new ApiError(404, "Account not found");
  return row;
}

export async function getMemberProfile(userId: string): Promise<MemberProfile> {
  return toMemberProfile(await loadProfileRow(userId));
}

function assertDueDateInRange(dueDate: string): void {
  const range = dueDateRange(todayISO());
  const min = addDays(range.min, -DUE_DATE_SLACK_DAYS);
  const max = addDays(range.max, DUE_DATE_SLACK_DAYS);
  if (dueDate < min || dueDate > max) {
    throw new ApiError(422, "Enter a due date within the next 40 weeks", [
      {
        field: "dueDate",
        message: "Enter a due date within the next 40 weeks",
      },
    ]);
  }
}

export async function updateMemberProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<MemberProfile> {
  const current = await loadProfileRow(userId);
  if (input.dueDate) {
    const unchanged = fromDbDateOrNull(current.dueDate) === input.dueDate;
    if (!unchanged) assertDueDateInRange(input.dueDate);
  }
  const prefs = input.notificationPrefs
    ? { ...parsePrefs(current.notificationPrefs), ...input.notificationPrefs }
    : undefined;

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        name: input.name,
        phone: input.phone,
        dueDate:
          input.dueDate === undefined
            ? undefined
            : input.dueDate === null
              ? null
              : toDbDate(input.dueDate),
        consentAcceptedAt:
          input.consentAcceptedAt === undefined
            ? undefined
            : new Date(input.consentAcceptedAt),
        emergencyContacts: input.emergencyContacts,
        weightUnit: input.weightUnit,
        notificationPrefs: prefs,
      },
    });
    if (input.notificationPrefs?.announcements !== undefined) {
      await tx.device.updateMany({
        where: { userId },
        data: { announcements: input.notificationPrefs.announcements },
      });
    }
  });
  return getMemberProfile(userId);
}

export async function saveBaby(
  userId: string,
  input: SaveBabyInput
): Promise<MemberProfile> {
  const today = todayISO();
  if (input.birthDate > addDays(today, 1)) {
    throw new ApiError(422, "The birth date can't be in the future", [
      { field: "birthDate", message: "The birth date can't be in the future" },
    ]);
  }
  if (input.birthDate < addDays(today, -365 * OLDEST_BABY_YEARS)) {
    throw new ApiError(422, "Enter your baby's birth date", [
      { field: "birthDate", message: "Enter your baby's birth date" },
    ]);
  }
  const birthDate = toDbDate(input.birthDate);
  await prisma.baby.upsert({
    where: { userId },
    create: { userId, name: input.name, birthDate },
    update: { name: input.name, birthDate },
  });
  return getMemberProfile(userId);
}

export async function deleteBaby(userId: string): Promise<MemberProfile> {
  const baby = await prisma.baby.findUnique({ where: { userId } });
  if (baby) {
    await prisma.baby.delete({ where: { userId } });
    await deleteStoredFile(baby.photoUrl);
  }
  return getMemberProfile(userId);
}

export async function replaceMemberPhoto(
  userId: string,
  file: Express.Multer.File,
  req: Request
): Promise<MemberProfile> {
  const current = await loadProfileRow(userId);
  const photoUrl = await persistUpload(file, "members", req);
  await prisma.user.update({ where: { id: userId }, data: { photoUrl } });
  await deleteStoredFile(current.photoUrl);
  return getMemberProfile(userId);
}

export async function deleteMemberPhoto(
  userId: string
): Promise<MemberProfile> {
  const current = await loadProfileRow(userId);
  await prisma.user.update({ where: { id: userId }, data: { photoUrl: null } });
  await deleteStoredFile(current.photoUrl);
  return getMemberProfile(userId);
}

export async function replaceBabyPhoto(
  userId: string,
  file: Express.Multer.File,
  req: Request
): Promise<MemberProfile> {
  const baby = await prisma.baby.findUnique({ where: { userId } });
  if (!baby) throw new ApiError(409, "Add your baby's details first");
  const photoUrl = await persistUpload(file, "babies", req);
  await prisma.baby.update({ where: { userId }, data: { photoUrl } });
  await deleteStoredFile(baby.photoUrl);
  return getMemberProfile(userId);
}

export async function deleteBabyPhoto(userId: string): Promise<MemberProfile> {
  const baby = await prisma.baby.findUnique({ where: { userId } });
  if (baby?.photoUrl) {
    await prisma.baby.update({ where: { userId }, data: { photoUrl: null } });
    await deleteStoredFile(baby.photoUrl);
  }
  return getMemberProfile(userId);
}

export async function deleteMemberAccount(userId: string): Promise<void> {
  const user = await loadProfileRow(userId);
  await prisma.user.delete({ where: { id: userId } });
  await Promise.all([
    deleteStoredFile(user.photoUrl),
    deleteStoredFile(user.baby?.photoUrl ?? null),
  ]);
  logger.info("Member deleted their account", { userId });
}
