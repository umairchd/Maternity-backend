export const ROLES = ["admin", "member"] as const;
export type Role = (typeof ROLES)[number];

export const USER_STATUSES = ["active", "blocked"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const MEMBER_STAGES = ["setup", "pregnancy", "postpartum"] as const;
export type MemberStage = (typeof MEMBER_STAGES)[number];

export const WEIGHT_UNITS = ["kg", "lb"] as const;
export type WeightUnit = (typeof WEIGHT_UNITS)[number];

export const NOTIFICATION_KINDS = [
  "weekly",
  "appointments",
  "medicines",
  "announcements",
] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export const PLATFORMS = ["ios", "android"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const APPOINTMENT_TYPES = ["checkup", "scan", "test", "other"] as const;
export type AppointmentType = (typeof APPOINTMENT_TYPES)[number];

export const SEVERITIES = ["mild", "moderate", "severe"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const FEED_KINDS = ["breast", "bottle"] as const;
export type FeedKind = (typeof FEED_KINDS)[number];

export const BREAST_SIDES = ["left", "right", "both"] as const;
export type BreastSide = (typeof BREAST_SIDES)[number];

export const DIAPER_KINDS = ["wet", "dirty", "both"] as const;
export type DiaperKind = (typeof DIAPER_KINDS)[number];

export const PUBLISH_STATUSES = ["draft", "published"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const ARTICLE_STATUSES = ["draft", "published", "hidden"] as const;
export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

export const CHECKLIST_ICONS = ["bag", "essentials", "clipboard"] as const;
export type ChecklistIcon = (typeof CHECKLIST_ICONS)[number];

export const WARNING_STAGES = ["pregnancy", "mother", "baby"] as const;
export type WarningStage = (typeof WARNING_STAGES)[number];

export const WARNING_ICONS = [
  "bleeding",
  "vision",
  "movement",
  "fever",
  "pain",
  "breathing",
  "timer",
  "feeding",
  "sleep",
  "mood",
  "alert",
] as const;
export type WarningIcon = (typeof WARNING_ICONS)[number];

export const LEGAL_DOC_IDS = ["terms", "privacy", "disclaimer"] as const;
export type LegalDocId = (typeof LEGAL_DOC_IDS)[number];

export const ANNOUNCEMENT_STATUSES = [
  "queued",
  "sending",
  "sent",
  "failed",
] as const;
export type AnnouncementStatus = (typeof ANNOUNCEMENT_STATUSES)[number];

export const UPLOAD_FOLDERS = ["weeks", "articles", "doctors"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const MAX_UPLOAD_MB = 4;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const FIRST_WEEK = 1;
export const LAST_WEEK = 42;
export const MAX_EMERGENCY_CONTACTS = 2;
