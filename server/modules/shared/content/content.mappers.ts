import type {
  Article as ArticleRow,
  ChecklistTemplate,
  Doctor as DoctorRow,
  PregnancyWeek,
  WarningSign as WarningSignRow,
} from "@prisma/client";
import { fromDbDateOrNull, isoOrNull } from "../../../utils/dbDate";
import type {
  ChecklistIcon,
  WarningIcon,
  WarningStage,
} from "../../../../shared/constants";
import {
  articleSectionSchema,
  checklistGroupSchema,
  type Article,
  type ArticleSection,
  type Checklist,
  type ChecklistGroup,
  type Doctor,
  type WarningSign,
  type WeekContent,
} from "../../../../shared/validators/content";

export function toWeekContent(row: PregnancyWeek): WeekContent {
  return {
    week: row.week,
    size: row.size,
    imageUrl: row.imageUrl,
    lengthCm: row.lengthCm,
    weightG: row.weightG,
    baby: row.baby,
    mother: row.mother,
    tip: row.tip,
    symptoms: row.symptoms,
  };
}

export function parseSections(value: unknown): ArticleSection[] {
  const parsed = articleSectionSchema.array().safeParse(value);
  return parsed.success ? parsed.data : [];
}

export function toArticle(row: ArticleRow): Article {
  return {
    id: row.id,
    categoryId: row.categoryId,
    title: row.title,
    summary: row.summary,
    imageUrl: row.imageUrl,
    readMinutes: row.readMinutes,
    weeks:
      row.weekFrom !== null && row.weekTo !== null
        ? [row.weekFrom, row.weekTo]
        : null,
    reviewer: {
      name: row.reviewerName,
      qualification: row.reviewerQualification,
    },
    reviewedOn: fromDbDateOrNull(row.reviewedOn),
    sections: parseSections(row.sections),
    publishedAt: isoOrNull(row.publishedAt),
  };
}

export function toWarningSign(row: WarningSignRow): WarningSign {
  return {
    id: row.id,
    stage: row.stage as WarningStage,
    title: row.title,
    detail: row.detail,
    icon: row.icon as WarningIcon,
  };
}

export function parseGroups(value: unknown): ChecklistGroup[] {
  const parsed = checklistGroupSchema.array().safeParse(value);
  return parsed.success ? parsed.data : [];
}

export function toChecklist(row: ChecklistTemplate): Checklist {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    icon: row.icon as ChecklistIcon,
    groups: parseGroups(row.groups),
  };
}

export function toDoctor(row: DoctorRow): Doctor {
  return {
    id: row.id,
    name: row.name,
    specialty: row.specialty,
    qualification: row.qualification,
    clinic: row.clinic,
    address: row.address,
    city: row.city,
    phone: row.phone,
    timings: row.timings,
    photoUrl: row.photoUrl,
    latitude: row.latitude,
    longitude: row.longitude,
  };
}
