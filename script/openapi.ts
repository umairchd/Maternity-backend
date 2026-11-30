import { writeFileSync } from "fs";
import path from "path";
import { z, type ZodTypeAny } from "zod";
import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
  OpenApiGeneratorV31,
} from "@asteasolutions/zod-to-openapi";
import { stringify } from "yaml";

extendZodWithOpenApi(z);

const auth = await import("../shared/validators/auth");
const member = await import("../shared/validators/member");
const records = await import("../shared/validators/records");
const content = await import("../shared/validators/content");
const { LEGAL_DOC_IDS } = await import("../shared/constants");

type Method = "get" | "post" | "put" | "patch" | "delete";

interface Route {
  method: Method;
  path: string;
  tag: string;
  operationId: string;
  summary: string;
  body?: ZodTypeAny;
  multipart?: boolean;
  params?: z.AnyZodObject;
  query?: z.AnyZodObject;
  response?: ZodTypeAny;
  status?: number;
  secured?: boolean;
}

const registry = new OpenAPIRegistry();
const bearer = registry.registerComponent("securitySchemes", "bearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
});

const ApiError = registry.register(
  "ApiError",
  z.object({
    statusCode: z.number().int(),
    data: z.null(),
    message: z.string(),
    success: z.literal(false),
    errors: z.array(
      z.object({ field: z.string().optional(), message: z.string() })
    ),
  })
);

const named = <T extends ZodTypeAny>(name: string, schema: T): T =>
  registry.register(name, schema);

const MemberProfile = named("MemberProfile", member.memberProfileSchema);
const MemberAuth = named("MemberAuth", auth.memberAuthSchema);
const RefreshResult = named("RefreshResult", auth.refreshResultSchema);
const DeviceRegistration = named("DeviceRegistration", member.deviceSchema);
const Appointment = named("Appointment", records.appointmentSchema);
const Medicine = named("Medicine", records.medicineSchema);
const WeightEntry = named("WeightEntry", records.weightEntrySchema);
const PressureEntry = named("PressureEntry", records.pressureEntrySchema);
const SymptomEntry = named("SymptomEntry", records.symptomEntrySchema);
const KickSession = named("KickSession", records.kickSessionSchema);
const Feed = named("Feed", records.feedSchema);
const DiaperChange = named("DiaperChange", records.diaperChangeSchema);
const BabyWeight = named("BabyWeight", records.babyWeightSchema);
const RecordsSnapshot = named("RecordsSnapshot", records.recordsSnapshotSchema);
const WeekContent = named("WeekContent", content.weekContentSchema);
const Tip = named("Tip", content.tipSchema);
const ArticleCategory = named("ArticleCategory", content.articleCategorySchema);
const Article = named("Article", content.articleSchema);
const Faq = named("Faq", content.faqSchema);
const WarningSign = named("WarningSign", content.warningSignSchema);
const Checklist = named("Checklist", content.checklistSchema);
const Symptom = named("Symptom", content.symptomSchema);
const Doctor = named("Doctor", content.doctorSchema);
const LegalDoc = named("LegalDoc", content.legalDocSchema);
const SupportContact = named("SupportContact", content.supportContactSchema);

const photoUpload = z.object({
  photo: z.string().openapi({ type: "string", format: "binary" }),
});
const idParam = records.recordIdParamSchema;
const dateParam = records.recordDateParamSchema;

function errorResponses(secured: boolean) {
  const error = (description: string) => ({
    description,
    content: { "application/json": { schema: ApiError } },
  });
  return {
    400: error("Validation failed; `errors` lists each field"),
    ...(secured ? { 401: error("Missing or expired access token") } : {}),
    ...(secured
      ? { 403: error("The account is blocked or not allowed here") }
      : {}),
    404: error("Not found"),
    422: error("A business rule was not met"),
  };
}

function route(r: Route): void {
  const secured = r.secured ?? true;
  registry.registerPath({
    method: r.method,
    path: r.path,
    tags: [r.tag],
    operationId: r.operationId,
    summary: r.summary,
    ...(secured ? { security: [{ [bearer.name]: [] }] } : {}),
    request: {
      ...(r.params ? { params: r.params } : {}),
      ...(r.query ? { query: r.query } : {}),
      ...(r.body
        ? {
            body: {
              content: {
                [r.multipart ? "multipart/form-data" : "application/json"]: {
                  schema: r.body,
                },
              },
            },
          }
        : {}),
    },
    responses: {
      [r.status ?? 200]: r.response
        ? {
            description: "OK",
            content: { "application/json": { schema: r.response } },
          }
        : { description: "OK" },
      ...errorResponses(secured),
    },
  });
}

const open = { secured: false };

route({
  ...open,
  method: "post",
  path: "/auth/signup",
  tag: "Auth",
  operationId: "signUp",
  summary: "Create a member account",
  body: auth.signupSchema,
  response: MemberAuth,
  status: 201,
});
route({
  ...open,
  method: "post",
  path: "/auth/login",
  tag: "Auth",
  operationId: "logIn",
  summary: "Sign in with email and password",
  body: auth.loginSchema,
  response: MemberAuth,
});
route({
  ...open,
  method: "post",
  path: "/auth/refresh",
  tag: "Auth",
  operationId: "refreshSession",
  summary:
    "Swap a refresh token for a new access token (the refresh token rotates)",
  body: auth.refreshSchema,
  response: RefreshResult,
});
route({
  ...open,
  method: "post",
  path: "/auth/logout",
  tag: "Auth",
  operationId: "logOut",
  summary: "Revoke the refresh token and forget this device's push token",
  body: auth.logoutSchema,
});
route({
  ...open,
  method: "post",
  path: "/auth/forgot-password",
  tag: "Auth",
  operationId: "requestPasswordReset",
  summary: "Email a password-reset link (always succeeds)",
  body: auth.forgotPasswordSchema,
});
route({
  ...open,
  method: "post",
  path: "/auth/reset-password",
  tag: "Auth",
  operationId: "resetPassword",
  summary: "Set a new password with the emailed token",
  body: auth.resetPasswordSchema,
});

route({
  method: "get",
  path: "/me",
  tag: "Profile",
  operationId: "getProfile",
  summary: "The member's profile",
  response: MemberProfile,
});
route({
  method: "patch",
  path: "/me",
  tag: "Profile",
  operationId: "updateProfile",
  summary: "Update profile fields, settings and consent",
  body: member.updateProfileSchema,
  response: MemberProfile,
});
route({
  method: "delete",
  path: "/me",
  tag: "Profile",
  operationId: "deleteAccount",
  summary: "Permanently delete the account and all its data",
});
route({
  method: "post",
  path: "/me/photo",
  tag: "Profile",
  operationId: "uploadProfilePhoto",
  summary: "Replace the member's photo",
  body: photoUpload,
  multipart: true,
  response: MemberProfile,
});
route({
  method: "delete",
  path: "/me/photo",
  tag: "Profile",
  operationId: "removeProfilePhoto",
  summary: "Remove the member's photo",
  response: MemberProfile,
});
route({
  method: "put",
  path: "/me/baby",
  tag: "Profile",
  operationId: "saveBaby",
  summary: '"My baby is born": save the baby and switch to postpartum mode',
  body: member.saveBabySchema,
  response: MemberProfile,
});
route({
  method: "delete",
  path: "/me/baby",
  tag: "Profile",
  operationId: "removeBaby",
  summary: "Remove the baby and return to pregnancy mode",
  response: MemberProfile,
});
route({
  method: "post",
  path: "/me/baby/photo",
  tag: "Profile",
  operationId: "uploadBabyPhoto",
  summary: "Replace the baby's photo",
  body: photoUpload,
  multipart: true,
  response: MemberProfile,
});
route({
  method: "delete",
  path: "/me/baby/photo",
  tag: "Profile",
  operationId: "removeBabyPhoto",
  summary: "Remove the baby's photo",
  response: MemberProfile,
});

route({
  method: "put",
  path: "/me/devices",
  tag: "Devices",
  operationId: "registerDevice",
  summary: "Register this device's FCM token for announcements",
  body: member.registerDeviceSchema,
  response: DeviceRegistration,
});
route({
  method: "delete",
  path: "/me/devices/{token}",
  tag: "Devices",
  operationId: "unregisterDevice",
  summary: "Stop sending announcements to a device",
  params: z.object({ token: z.string() }),
});

route({
  method: "get",
  path: "/me/records",
  tag: "Records",
  operationId: "getRecords",
  summary: "Every private record of the member, for a fresh sync",
  response: RecordsSnapshot,
});

const recordRoutes: [string, string, ZodTypeAny, ZodTypeAny][] = [
  ["appointments", "Appointment", records.appointmentInputSchema, Appointment],
  ["medicines", "Medicine", records.medicineInputSchema, Medicine],
  ["weights", "Weight", records.weightInputSchema, WeightEntry],
  [
    "blood-pressures",
    "BloodPressure",
    records.pressureInputSchema,
    PressureEntry,
  ],
  [
    "symptom-entries",
    "SymptomEntry",
    records.symptomEntryInputSchema,
    SymptomEntry,
  ],
  ["kick-sessions", "KickSession", records.kickSessionInputSchema, KickSession],
  ["feeds", "Feed", records.feedInputSchema, Feed],
  ["diapers", "DiaperChange", records.diaperInputSchema, DiaperChange],
  ["baby-weights", "BabyWeight", records.babyWeightInputSchema, BabyWeight],
];
for (const [segment, name, input, output] of recordRoutes) {
  route({
    method: "put",
    path: `/me/${segment}/{id}`,
    tag: "Records",
    operationId: `save${name}`,
    summary: `Create or replace a ${name} by the app's own id (idempotent)`,
    params: idParam,
    body: input,
    response: output,
  });
  route({
    method: "delete",
    path: `/me/${segment}/{id}`,
    tag: "Records",
    operationId: `delete${name}`,
    summary: `Delete a ${name} (idempotent)`,
    params: idParam,
  });
}
route({
  method: "put",
  path: "/me/medicine-doses/{date}",
  tag: "Records",
  operationId: "saveDoseDay",
  summary: "Replace the doses ticked as taken on a day (empty clears the day)",
  params: dateParam,
  body: records.doseDayInputSchema,
  response: z.array(z.string()),
});
route({
  method: "put",
  path: "/me/notes/{date}",
  tag: "Records",
  operationId: "saveNote",
  summary: "Save the daily note (blank text deletes it)",
  params: dateParam,
  body: records.noteInputSchema,
  response: z.string(),
});
route({
  method: "delete",
  path: "/me/notes/{date}",
  tag: "Records",
  operationId: "deleteNote",
  summary: "Delete the daily note",
  params: dateParam,
});
route({
  method: "put",
  path: "/me/checklist-ticks/{itemId}",
  tag: "Records",
  operationId: "tickChecklistItem",
  summary: "Tick a checklist item",
  params: records.itemIdParamSchema,
});
route({
  method: "delete",
  path: "/me/checklist-ticks/{itemId}",
  tag: "Records",
  operationId: "untickChecklistItem",
  summary: "Untick a checklist item",
  params: records.itemIdParamSchema,
});
route({
  method: "put",
  path: "/me/bookmarks/{articleId}",
  tag: "Records",
  operationId: "addBookmark",
  summary: "Bookmark an article",
  params: records.articleIdParamSchema,
});
route({
  method: "delete",
  path: "/me/bookmarks/{articleId}",
  tag: "Records",
  operationId: "removeBookmark",
  summary: "Remove a bookmark",
  params: records.articleIdParamSchema,
});

route({
  ...open,
  method: "get",
  path: "/content/weeks",
  tag: "Weeks",
  operationId: "getWeeks",
  summary: "Published content for every pregnancy week",
  response: z.array(WeekContent),
});
route({
  ...open,
  method: "get",
  path: "/content/weeks/{week}",
  tag: "Weeks",
  operationId: "getWeek",
  summary: "One week's published content",
  params: content.weekParamSchema,
  response: WeekContent,
});
route({
  ...open,
  method: "get",
  path: "/content/tips",
  tag: "Tips",
  operationId: "getTips",
  summary: "Daily tips in rotation order",
  response: z.array(Tip),
});
route({
  ...open,
  method: "get",
  path: "/content/article-categories",
  tag: "Articles",
  operationId: "getArticleCategories",
  summary: "Library categories in display order",
  response: z.array(ArticleCategory),
});
route({
  ...open,
  method: "get",
  path: "/content/articles",
  tag: "Articles",
  operationId: "getArticles",
  summary: "Every published article with its sections",
  response: z.array(Article),
});
route({
  ...open,
  method: "get",
  path: "/content/articles/{id}",
  tag: "Articles",
  operationId: "getArticle",
  summary: "One published article",
  params: z.object({ id: z.string() }),
  response: Article,
});
route({
  ...open,
  method: "get",
  path: "/content/faqs",
  tag: "Faqs",
  operationId: "getFaqs",
  summary: "FAQs in display order",
  response: z.array(Faq),
});
route({
  ...open,
  method: "get",
  path: "/content/warning-signs",
  tag: "WarningSigns",
  operationId: "getWarningSigns",
  summary: "Warning signs for pregnancy and after birth",
  response: z.array(WarningSign),
});
route({
  ...open,
  method: "get",
  path: "/content/checklists",
  tag: "Checklists",
  operationId: "getChecklists",
  summary: "Published checklist templates",
  response: z.array(Checklist),
});
route({
  ...open,
  method: "get",
  path: "/content/symptoms",
  tag: "Symptoms",
  operationId: "getSymptoms",
  summary: "The symptom list for the symptom log",
  response: z.array(Symptom),
});
route({
  ...open,
  method: "get",
  path: "/content/doctors",
  tag: "Doctors",
  operationId: "getDoctors",
  summary:
    "Active doctors and clinics; search by name, specialty, clinic or city",
  query: content.doctorsQuerySchema,
  response: z.array(Doctor),
});
route({
  ...open,
  method: "get",
  path: "/content/legal/{id}",
  tag: "Legal",
  operationId: "getLegalDoc",
  summary: `One of ${LEGAL_DOC_IDS.join(", ")}`,
  params: content.legalDocParamSchema,
  response: LegalDoc,
});
route({
  ...open,
  method: "get",
  path: "/content/support",
  tag: "Legal",
  operationId: "getSupportContact",
  summary: "The support contact shown in Settings",
  response: SupportContact,
});

const document = new OpenApiGeneratorV31(registry.definitions).generateDocument(
  {
    openapi: "3.1.0",
    info: {
      title: "Api",
      version: "1.0.0",
      description: [
        "Maternity API for the mobile app, generated from shared/validators by `npm run openapi`.",
        "Every JSON response is wrapped in an envelope: `{ statusCode, data, message, success }`.",
        "The schemas below describe `data`; clients unwrap the envelope once, in their base query.",
        "Errors use the same envelope with `success: false` and a list of field `errors`.",
        "Access tokens are short-lived JWTs sent as `Authorization: Bearer`; renew them with /auth/refresh.",
      ].join("\n"),
    },
    servers: [{ url: "/api", description: "Base API path" }],
  }
);

const out = path.resolve(import.meta.dirname, "..", "docs", "openapi.yaml");
writeFileSync(out, stringify(document, { lineWidth: 0 }));
console.log(
  `Wrote ${path.relative(process.cwd(), out)} (${Object.keys(document.paths ?? {}).length} paths)`
);
