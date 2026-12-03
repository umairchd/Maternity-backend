import type {
  Appointment as AppointmentRow,
  BabyWeight as BabyWeightRow,
  DiaperChange as DiaperRow,
  Feed as FeedRow,
  KickSession as KickRow,
  Medicine as MedicineRow,
  PressureEntry as PressureRow,
  SymptomEntry as SymptomRow,
  WeightEntry as WeightRow,
} from "@prisma/client";
import { prisma } from "../../../db";
import { ApiError } from "../../../utils/ApiError";
import { fromDbDate, toDbDate } from "../../../utils/dbDate";
import type {
  AppointmentType,
  BreastSide,
  DiaperKind,
  Severity,
} from "../../../../shared/constants";
import type {
  Appointment,
  AppointmentInput,
  BabyWeight,
  BabyWeightInput,
  DiaperChange,
  DiaperInput,
  DoseDayInput,
  Feed,
  FeedInput,
  KickSession,
  KickSessionInput,
  Medicine,
  MedicineInput,
  NoteInput,
  PressureEntry,
  PressureInput,
  RecordsSnapshot,
  SymptomEntry,
  SymptomEntryInput,
  WeightEntry,
  WeightInput,
} from "./records.validators";

const key = (userId: string, id: string) => ({ userId_id: { userId, id } });

const toAppointment = (row: AppointmentRow): Appointment => ({
  id: row.id,
  type: row.type as AppointmentType,
  date: fromDbDate(row.date),
  time: row.time,
  doctor: row.doctor,
  location: row.location,
  notes: row.notes,
  done: row.done,
});

const toMedicine = (row: MedicineRow): Medicine => ({
  id: row.id,
  name: row.name,
  dose: row.dose,
  times: row.times,
  reminders: row.reminders,
});

const toWeight = (row: WeightRow): WeightEntry => ({
  id: row.id,
  date: fromDbDate(row.date),
  kg: row.kg,
});

const toPressure = (row: PressureRow): PressureEntry => ({
  id: row.id,
  date: fromDbDate(row.date),
  time: row.time,
  systolic: row.systolic,
  diastolic: row.diastolic,
  pulse: row.pulse,
});

const toSymptomEntry = (row: SymptomRow): SymptomEntry => ({
  id: row.id,
  date: fromDbDate(row.date),
  time: row.time,
  symptoms: row.symptoms,
  severity: row.severity as Severity,
  note: row.note,
});

const toKickSession = (row: KickRow): KickSession => ({
  id: row.id,
  startedAt: row.startedAt.toISOString(),
  endedAt: row.endedAt.toISOString(),
  count: row.count,
});

const toFeed = (row: FeedRow): Feed =>
  row.kind === "breast"
    ? {
        id: row.id,
        kind: "breast",
        date: fromDbDate(row.date),
        time: row.time,
        side: (row.side ?? "both") as BreastSide,
        minutes: row.minutes ?? 0,
      }
    : {
        id: row.id,
        kind: "bottle",
        date: fromDbDate(row.date),
        time: row.time,
        ml: row.ml ?? 0,
      };

const toDiaper = (row: DiaperRow): DiaperChange => ({
  id: row.id,
  date: fromDbDate(row.date),
  time: row.time,
  kind: row.kind as DiaperKind,
});

const toBabyWeight = (row: BabyWeightRow): BabyWeight => ({
  id: row.id,
  date: fromDbDate(row.date),
  grams: row.grams,
});

const newestFirst = [{ date: "desc" as const }, { createdAt: "desc" as const }];
const newestTimeFirst = [
  { date: "desc" as const },
  { time: "desc" as const },
  { createdAt: "desc" as const },
];

export async function getRecordsSnapshot(
  userId: string
): Promise<RecordsSnapshot> {
  const where = { userId };
  const [
    appointments,
    medicines,
    doseDays,
    weights,
    pressures,
    symptomEntries,
    notes,
    kickSessions,
    feeds,
    diapers,
    babyWeights,
    ticks,
    bookmarks,
  ] = await Promise.all([
    prisma.appointment.findMany({
      where,
      orderBy: [{ date: "asc" }, { time: "asc" }],
    }),
    prisma.medicine.findMany({ where, orderBy: { createdAt: "asc" } }),
    prisma.medicineDoseDay.findMany({ where }),
    prisma.weightEntry.findMany({ where, orderBy: newestFirst }),
    prisma.pressureEntry.findMany({ where, orderBy: newestTimeFirst }),
    prisma.symptomEntry.findMany({ where, orderBy: newestTimeFirst }),
    prisma.dailyNote.findMany({ where }),
    prisma.kickSession.findMany({ where, orderBy: { startedAt: "desc" } }),
    prisma.feed.findMany({ where, orderBy: newestTimeFirst }),
    prisma.diaperChange.findMany({ where, orderBy: newestTimeFirst }),
    prisma.babyWeight.findMany({ where, orderBy: newestFirst }),
    prisma.checklistTick.findMany({ where, orderBy: { createdAt: "asc" } }),
    prisma.bookmark.findMany({ where, orderBy: { createdAt: "desc" } }),
  ]);

  return {
    appointments: appointments.map(toAppointment),
    medicines: medicines.map(toMedicine),
    medicineDoses: Object.fromEntries(
      doseDays.map((day) => [fromDbDate(day.date), day.taken])
    ),
    weights: weights.map(toWeight),
    pressures: pressures.map(toPressure),
    symptomEntries: symptomEntries.map(toSymptomEntry),
    notes: Object.fromEntries(
      notes.map((note) => [fromDbDate(note.date), note.body])
    ),
    kickSessions: kickSessions.map(toKickSession),
    feeds: feeds.map(toFeed),
    diapers: diapers.map(toDiaper),
    babyWeights: babyWeights.map(toBabyWeight),
    checklistTicks: ticks.map((tick) => tick.itemId),
    bookmarks: bookmarks.map((bookmark) => bookmark.articleId),
  };
}

export async function upsertAppointment(
  userId: string,
  id: string,
  input: AppointmentInput
): Promise<Appointment> {
  const data = { ...input, date: toDbDate(input.date) };
  const row = await prisma.appointment.upsert({
    where: key(userId, id),
    create: { userId, id, ...data },
    update: data,
  });
  return toAppointment(row);
}

export async function deleteAppointment(
  userId: string,
  id: string
): Promise<void> {
  await prisma.appointment.deleteMany({ where: { userId, id } });
}

export async function upsertMedicine(
  userId: string,
  id: string,
  input: MedicineInput
): Promise<Medicine> {
  const row = await prisma.medicine.upsert({
    where: key(userId, id),
    create: { userId, id, ...input },
    update: input,
  });
  return toMedicine(row);
}

export async function deleteMedicine(
  userId: string,
  id: string
): Promise<void> {
  await prisma.medicine.deleteMany({ where: { userId, id } });
}

export async function saveDoseDay(
  userId: string,
  date: string,
  input: DoseDayInput
): Promise<string[]> {
  const where = { userId_date: { userId, date: toDbDate(date) } };
  if (input.taken.length === 0) {
    await prisma.medicineDoseDay.deleteMany({
      where: { userId, date: toDbDate(date) },
    });
    return [];
  }
  const row = await prisma.medicineDoseDay.upsert({
    where,
    create: { userId, date: toDbDate(date), taken: input.taken },
    update: { taken: input.taken },
  });
  return row.taken;
}

export async function upsertWeight(
  userId: string,
  id: string,
  input: WeightInput
): Promise<WeightEntry> {
  const date = toDbDate(input.date);
  const [, row] = await prisma.$transaction([
    prisma.weightEntry.deleteMany({ where: { userId, date, id: { not: id } } }),
    prisma.weightEntry.upsert({
      where: key(userId, id),
      create: { userId, id, date, kg: input.kg },
      update: { date, kg: input.kg },
    }),
  ]);
  return toWeight(row);
}

export async function deleteWeight(userId: string, id: string): Promise<void> {
  await prisma.weightEntry.deleteMany({ where: { userId, id } });
}

export async function upsertPressure(
  userId: string,
  id: string,
  input: PressureInput
): Promise<PressureEntry> {
  const data = { ...input, date: toDbDate(input.date) };
  const row = await prisma.pressureEntry.upsert({
    where: key(userId, id),
    create: { userId, id, ...data },
    update: data,
  });
  return toPressure(row);
}

export async function deletePressure(
  userId: string,
  id: string
): Promise<void> {
  await prisma.pressureEntry.deleteMany({ where: { userId, id } });
}

export async function upsertSymptomEntry(
  userId: string,
  id: string,
  input: SymptomEntryInput
): Promise<SymptomEntry> {
  const data = { ...input, date: toDbDate(input.date) };
  const row = await prisma.symptomEntry.upsert({
    where: key(userId, id),
    create: { userId, id, ...data },
    update: data,
  });
  return toSymptomEntry(row);
}

export async function deleteSymptomEntry(
  userId: string,
  id: string
): Promise<void> {
  await prisma.symptomEntry.deleteMany({ where: { userId, id } });
}

export async function saveNote(
  userId: string,
  date: string,
  input: NoteInput
): Promise<string> {
  const body = input.text.trim();
  const dbDate = toDbDate(date);
  if (!body) {
    await prisma.dailyNote.deleteMany({ where: { userId, date: dbDate } });
    return "";
  }
  const row = await prisma.dailyNote.upsert({
    where: { userId_date: { userId, date: dbDate } },
    create: { userId, date: dbDate, body },
    update: { body },
  });
  return row.body;
}

export async function deleteNote(userId: string, date: string): Promise<void> {
  await prisma.dailyNote.deleteMany({
    where: { userId, date: toDbDate(date) },
  });
}

export async function upsertKickSession(
  userId: string,
  id: string,
  input: KickSessionInput
): Promise<KickSession> {
  const data = {
    startedAt: new Date(input.startedAt),
    endedAt: new Date(input.endedAt),
    count: input.count,
  };
  const row = await prisma.kickSession.upsert({
    where: key(userId, id),
    create: { userId, id, ...data },
    update: data,
  });
  return toKickSession(row);
}

export async function deleteKickSession(
  userId: string,
  id: string
): Promise<void> {
  await prisma.kickSession.deleteMany({ where: { userId, id } });
}

export async function upsertFeed(
  userId: string,
  id: string,
  input: FeedInput
): Promise<Feed> {
  const data =
    input.kind === "breast"
      ? {
          kind: input.kind,
          date: toDbDate(input.date),
          time: input.time,
          side: input.side,
          minutes: input.minutes,
          ml: null,
        }
      : {
          kind: input.kind,
          date: toDbDate(input.date),
          time: input.time,
          side: null,
          minutes: null,
          ml: input.ml,
        };
  const row = await prisma.feed.upsert({
    where: key(userId, id),
    create: { userId, id, ...data },
    update: data,
  });
  return toFeed(row);
}

export async function deleteFeed(userId: string, id: string): Promise<void> {
  await prisma.feed.deleteMany({ where: { userId, id } });
}

export async function upsertDiaper(
  userId: string,
  id: string,
  input: DiaperInput
): Promise<DiaperChange> {
  const data = { ...input, date: toDbDate(input.date) };
  const row = await prisma.diaperChange.upsert({
    where: key(userId, id),
    create: { userId, id, ...data },
    update: data,
  });
  return toDiaper(row);
}

export async function deleteDiaper(userId: string, id: string): Promise<void> {
  await prisma.diaperChange.deleteMany({ where: { userId, id } });
}

// The app saves the weight entered with the birth under this id.
export const BIRTH_WEIGHT_ID = "birth";

// One weigh-in per day, but the birth weight stays beside a weigh-in on the birth day.
export async function upsertBabyWeight(
  userId: string,
  id: string,
  input: BabyWeightInput
): Promise<BabyWeight> {
  const date = toDbDate(input.date);
  const upsert = prisma.babyWeight.upsert({
    where: key(userId, id),
    create: { userId, id, date, grams: input.grams },
    update: { date, grams: input.grams },
  });
  if (id === BIRTH_WEIGHT_ID) return toBabyWeight(await upsert);
  const [, row] = await prisma.$transaction([
    prisma.babyWeight.deleteMany({
      where: { userId, date, id: { notIn: [id, BIRTH_WEIGHT_ID] } },
    }),
    upsert,
  ]);
  return toBabyWeight(row);
}

export async function deleteBabyWeight(
  userId: string,
  id: string
): Promise<void> {
  await prisma.babyWeight.deleteMany({ where: { userId, id } });
}

export async function tickChecklistItem(
  userId: string,
  itemId: string
): Promise<void> {
  await prisma.checklistTick.upsert({
    where: { userId_itemId: { userId, itemId } },
    create: { userId, itemId },
    update: {},
  });
}

export async function untickChecklistItem(
  userId: string,
  itemId: string
): Promise<void> {
  await prisma.checklistTick.deleteMany({ where: { userId, itemId } });
}

export async function addBookmark(
  userId: string,
  articleId: string
): Promise<void> {
  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { status: true },
  });
  if (!article || article.status !== "published") {
    throw new ApiError(404, "Article not found");
  }
  await prisma.bookmark.upsert({
    where: { userId_articleId: { userId, articleId } },
    create: { userId, articleId },
    update: {},
  });
}

export async function deleteBookmark(
  userId: string,
  articleId: string
): Promise<void> {
  await prisma.bookmark.deleteMany({ where: { userId, articleId } });
}
