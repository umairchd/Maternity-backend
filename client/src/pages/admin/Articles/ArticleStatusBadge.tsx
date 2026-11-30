import { useTranslation } from "react-i18next";
import { StatusDot, type DotTone } from "@/components/Card";
import type { ArticleStatus } from "@shared/constants";

const TONES: Record<ArticleStatus, DotTone> = {
  published: "normal",
  draft: "watch",
  hidden: "muted",
};

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
  const { t } = useTranslation();
  return (
    <StatusDot tone={TONES[status]}>{t(`articles.status.${status}`)}</StatusDot>
  );
}
