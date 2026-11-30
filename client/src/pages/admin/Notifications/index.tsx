import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { BellRing, Info, Send } from "lucide-react";
import {
  Card,
  CardHeader,
  EmptyState,
  StatusDot,
  type DotTone,
} from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { RHFForm, RHFInput, RHFTextarea } from "@/components/form";
import { PageHeader } from "@/components/PageHeader";
import { Pagination } from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { formatDateTime, formatNumber } from "@/lib/format";
import type { AnnouncementStatus } from "@shared/constants";
import {
  ANNOUNCEMENT_MESSAGE_MAX,
  ANNOUNCEMENT_TITLE_MAX,
  createAnnouncementSchema,
  type CreateAnnouncementInput,
} from "@shared/validators/announcements";
import {
  useAnnouncements,
  useAudience,
  useSendAnnouncement,
} from "./api/announcements";

const STATUS_TONES: Record<AnnouncementStatus, DotTone> = {
  queued: "watch",
  sending: "watch",
  sent: "normal",
  failed: "alert",
};

function NotificationPreview({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="rounded-[28px] bg-[linear-gradient(135deg,#ffbad7_0%,#f7d8e0_40%,#e4cff0_70%,#ffb5d0_100%)] p-4">
      <p className="mb-2 text-center text-xs text-ink-2">
        {t("notifications.previewLabel")}
      </p>
      <div className="rounded-[18px] bg-white/80 p-3 shadow-soft backdrop-blur">
        <div className="mb-1 flex items-center gap-2 text-[11px] text-muted">
          <span className="bg-glow inline-block size-4 rounded-[5px]" />
          <span className="uppercase tracking-wide">{t("brand.name")}</span>
          <span className="ms-auto">{t("notifications.now")}</span>
        </div>
        <p className="text-sm font-semibold text-ink">
          {title || t("notifications.titlePlaceholder")}
        </p>
        <p className="text-[13px] leading-snug text-ink-2">
          {message || t("notifications.messagePlaceholder")}
        </p>
      </div>
    </div>
  );
}

function Composer() {
  const { t } = useTranslation();
  const { data: audience } = useAudience();
  const send = useSendAnnouncement();
  const handleApiError = useApiErrorHandler();
  const [confirming, setConfirming] = useState<CreateAnnouncementInput | null>(
    null
  );
  const form = useForm<CreateAnnouncementInput>({
    resolver: zodResolver(createAnnouncementSchema),
    defaultValues: { title: "", message: "" },
  });
  const title = useWatch({ control: form.control, name: "title" });
  const message = useWatch({ control: form.control, name: "message" });
  const pushNotConfigured = audience && !audience.pushConfigured;

  const deliver = async () => {
    if (!confirming) return;
    try {
      await send.mutateAsync(confirming);
      form.reset();
      toast({ title: t("notifications.sending") });
    } catch (error) {
      handleApiError(error, {
        setError: form.setError,
        fields: ["title", "message"],
      });
    }
  };

  return (
    <Card>
      <CardHeader title={t("notifications.composeTitle")} />
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[1fr_260px]">
        <RHFForm
          form={form}
          onSubmit={setConfirming}
          className="flex flex-col gap-3.5"
        >
          <RHFInput
            name="title"
            label={t("notifications.titleField")}
            maxLength={ANNOUNCEMENT_TITLE_MAX}
            hint={t("notifications.counter", {
              used: title.length,
              max: ANNOUNCEMENT_TITLE_MAX,
            })}
          />
          <RHFTextarea
            name="message"
            label={t("notifications.message")}
            rows={4}
            maxLength={ANNOUNCEMENT_MESSAGE_MAX}
            hint={t("notifications.counter", {
              used: message.length,
              max: ANNOUNCEMENT_MESSAGE_MAX,
            })}
          />
          <p className="flex items-start gap-2 text-[13px] text-ink-2">
            <BellRing className="mt-0.5 size-4 shrink-0 text-brand-press" />
            {audience
              ? t("notifications.audience", {
                  count: audience.devices,
                  devices: formatNumber(audience.devices),
                  members: t("notifications.users", {
                    count: audience.members,
                    formatted: formatNumber(audience.members),
                  }),
                })
              : t("common.loading")}
          </p>
          {pushNotConfigured && (
            <p className="flex items-start gap-2 rounded-field bg-rose-50 p-3 text-xs leading-relaxed text-ink-2">
              <Info className="mt-0.5 size-3.5 shrink-0 text-warning" />
              {t("notifications.notConfigured")}
            </p>
          )}
          <Button type="submit" className="self-start" loading={send.isPending}>
            <Send />
            {t("notifications.sendToAll")}
          </Button>
        </RHFForm>
        <NotificationPreview title={title} message={message} />
      </div>
      <ConfirmDialog
        open={Boolean(confirming)}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={t("notifications.confirmTitle")}
        description={t("notifications.confirmBody", {
          count: audience?.devices ?? 0,
          devices: formatNumber(audience?.devices ?? 0),
        })}
        confirmLabel={t("notifications.sendNow")}
        onConfirm={() => void deliver()}
      />
    </Card>
  );
}

function History() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAnnouncements(page);
  return (
    <Card>
      <CardHeader title={t("notifications.historyTitle")} />
      {isLoading ? (
        <Skeleton className="h-40" />
      ) : !data?.items.length ? (
        <EmptyState
          icon={Send}
          title={t("notifications.empty")}
          body={t("notifications.emptyBody")}
        />
      ) : (
        <ul>
          {data.items.map((item) => (
            <li
              key={item.id}
              className="border-t border-line py-3 first:border-t-0"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-0.5 text-sm text-ink-2">{item.message}</p>
                </div>
                <StatusDot tone={STATUS_TONES[item.status]}>
                  {t(`notifications.status.${item.status}`)}
                </StatusDot>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                {[
                  formatDateTime(item.sentAt ?? item.createdAt),
                  item.sentBy,
                  t("notifications.delivery", {
                    delivered: formatNumber(item.delivered),
                    recipients: formatNumber(item.recipients),
                  }),
                  item.failed
                    ? t("notifications.failedCount", { count: item.failed })
                    : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
      <Pagination meta={data?.pagination} onPage={setPage} />
    </Card>
  );
}

export default function Notifications() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader
        title={t("notifications.title")}
        subtitle={t("notifications.subtitle")}
      />
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Composer />
        <History />
      </div>
    </>
  );
}
