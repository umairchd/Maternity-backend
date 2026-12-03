import "dotenv/config";
import { readFileSync } from "fs";
import path from "path";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import type {
  ArticleSection,
  Checklist,
  Doctor,
  Faq,
  WarningSign,
  WeekContent,
} from "../../shared/validators/content";
import type { WarningStage } from "../../shared/constants";

interface SeedArticle {
  id: string;
  categoryId: string;
  title: string;
  summary: string;
  readMinutes: number;
  weeks: [number, number] | null;
  // Empty until a named clinician has reviewed it; the app hides the box until then.
  reviewer: { name: string; qualification: string };
  reviewedOn: string | null;
  sections: ArticleSection[];
}

interface SeedLegalDoc {
  id: string;
  title: string;
  paragraphs: string[];
}

const AFTER_BIRTH_CATEGORIES = new Set([
  "postpartum",
  "breastfeeding",
  "newborn",
]);
const DATA_DIR = path.join(import.meta.dirname, "data");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL must be set to run the seed.");
  process.exit(1);
}
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

function load<T>(name: string): T {
  return JSON.parse(
    readFileSync(path.join(DATA_DIR, `${name}.json`), "utf8")
  ) as T;
}

const date = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

async function seedAdmin(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL ?? "admin@example.com")
    .trim()
    .toLowerCase();
  const suppliedPassword = process.env.ADMIN_PASSWORD;
  if (!suppliedPassword && process.env.NODE_ENV === "production") {
    throw new Error(
      "Set ADMIN_PASSWORD to seed the first admin in production."
    );
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`✓ Admin ${email} already exists — left untouched.`);
    return;
  }
  const password = suppliedPassword ?? "ChangeMe123!";
  await prisma.user.create({
    data: {
      email,
      name: process.env.ADMIN_NAME ?? "Admin",
      password: await bcrypt.hash(password, 12),
      role: "admin",
    },
  });
  console.log(`✓ Created admin ${email}`);
  console.log(
    suppliedPassword
      ? "  Password: from ADMIN_PASSWORD (not echoed)."
      : `  Password: ${password} — a known default; change it after first login.`
  );
}

async function seedWeeks(): Promise<void> {
  const weeks = load<Omit<WeekContent, "tip" | "imageUrl">[]>("weeks");
  for (const week of weeks) {
    await prisma.pregnancyWeek.upsert({
      where: { week: week.week },
      create: {
        week: week.week,
        size: week.size,
        lengthCm: week.lengthCm,
        weightG: week.weightG,
        baby: week.baby,
        mother: week.mother,
        symptoms: week.symptoms,
        status: "published",
        publishedAt: new Date(),
      },
      update: {},
    });
  }
  console.log(`✓ Weeks: ${weeks.length}`);
}

async function seedTips(): Promise<void> {
  if ((await prisma.dailyTip.count()) > 0) {
    console.log("✓ Tips already present — left untouched.");
    return;
  }
  const tips = load<string[]>("tips");
  await prisma.dailyTip.createMany({
    data: tips.map((text, position) => ({ text, position })),
  });
  console.log(`✓ Tips: ${tips.length}`);
}

async function seedArticles(): Promise<void> {
  const categories = load<{ id: string; title: string }[]>("categories");
  for (const [position, category] of categories.entries()) {
    await prisma.articleCategory.upsert({
      where: { id: category.id },
      create: {
        ...category,
        position,
        afterBirth: AFTER_BIRTH_CATEGORIES.has(category.id),
      },
      update: {},
    });
  }
  const articles = load<SeedArticle[]>("articles");
  for (const article of articles) {
    await prisma.article.upsert({
      where: { id: article.id },
      create: {
        id: article.id,
        categoryId: article.categoryId,
        title: article.title,
        summary: article.summary,
        readMinutes: article.readMinutes,
        weekFrom: article.weeks?.[0] ?? null,
        weekTo: article.weeks?.[1] ?? null,
        reviewerName: article.reviewer.name,
        reviewerQualification: article.reviewer.qualification,
        reviewedOn: article.reviewedOn ? date(article.reviewedOn) : null,
        sections: article.sections as object[],
        status: "published",
        publishedAt: new Date(),
      },
      update: {},
    });
  }
  console.log(
    `✓ Categories: ${categories.length}, articles: ${articles.length}`
  );
}

async function seedLists(): Promise<void> {
  const faqs = load<Faq[]>("faqs");
  for (const [position, faq] of faqs.entries()) {
    await prisma.faq.upsert({
      where: { id: faq.id },
      create: { ...faq, position },
      update: {},
    });
  }

  const signs =
    load<Record<WarningStage, Omit<WarningSign, "stage">[]>>("warningSigns");
  let signCount = 0;
  for (const [stage, list] of Object.entries(signs)) {
    for (const [position, sign] of list.entries()) {
      await prisma.warningSign.upsert({
        where: { id: `${stage}.${sign.id}` },
        create: { ...sign, id: `${stage}.${sign.id}`, stage, position },
        update: {},
      });
      signCount += 1;
    }
  }

  const checklists = load<Checklist[]>("checklists");
  for (const [position, checklist] of checklists.entries()) {
    await prisma.checklistTemplate.upsert({
      where: { id: checklist.id },
      create: { ...checklist, groups: checklist.groups as object[], position },
      update: {},
    });
  }

  const symptoms = load<{ id: string; label: string }[]>("symptoms");
  for (const [position, symptom] of symptoms.entries()) {
    await prisma.symptom.upsert({
      where: { id: symptom.id },
      create: { ...symptom, position },
      update: {},
    });
  }
  console.log(
    `✓ FAQs: ${faqs.length}, warning signs: ${signCount}, checklists: ${checklists.length}, symptoms: ${symptoms.length}`
  );
}

async function seedDoctors(): Promise<void> {
  const doctors =
    load<Omit<Doctor, "photoUrl" | "latitude" | "longitude">[]>("doctors");
  for (const doctor of doctors) {
    await prisma.doctor.upsert({
      where: { id: doctor.id },
      create: doctor,
      update: {},
    });
  }
  console.log(`✓ Doctors: ${doctors.length}`);
}

async function seedSettings(): Promise<void> {
  const docs = load<SeedLegalDoc[]>("legal");
  for (const doc of docs) {
    await prisma.legalDocument.upsert({
      where: { id: doc.id },
      create: {
        id: doc.id,
        title: doc.title,
        body: doc.paragraphs.join("\n\n"),
      },
      update: {},
    });
  }
  const support = load<{ email: string }>("support");
  await prisma.appSetting.upsert({
    where: { key: "support" },
    create: { key: "support", value: { email: support.email, phone: null } },
    update: {},
  });
  console.log(`✓ Legal documents: ${docs.length}, support contact`);
}

async function main(): Promise<void> {
  await seedAdmin();
  await seedWeeks();
  await seedTips();
  await seedArticles();
  await seedLists();
  await seedDoctors();
  await seedSettings();
}

main()
  .catch((err: unknown) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
