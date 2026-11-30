import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { z } from "zod";
import { Card, StatusDot } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { FieldChrome, RHFForm, RHFInput, RHFTextarea } from "@/components/form";
import { ImageUpload } from "@/components/ImageUpload";
import { PageHeader } from "@/components/PageHeader";
import { TagInput } from "@/components/TagInput";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { formatDate } from "@/lib/format";
import { LAST_WEEK } from "@shared/constants";
import {
  publishWeekSchema,
  type AdminWeek,
  type AdminWeekSummary,
  type PublishWeekInput,
} from "@shared/validators/weeks";
import { usePublishWeek, useWeek, useWeeks } from "./api/weeks";
import { WeekChips } from "./WeekChips";
import { WeekPreviewDialog } from "./WeekPreviewDialog";

const FORM_ID = "week-form";

const makeSchema = (t: TFunction) =>
  publishWeekSchema.extend({
    baby: z.string().trim().min(1, t("weeks.errors.baby")).max(2000),
    mother: z.string().trim().min(1, t("weeks.errors.mother")).max(2000),
  });

const toFormValues = (week: AdminWeek): PublishWeekInput => ({
  size: week.size ?? "",
  imageUrl: week.imageUrl,
  lengthCm: week.lengthCm,
  weightG: week.weightG,
  baby: week.baby,
  mother: week.mother,
  tip: week.tip,
  symptoms: week.symptoms,
});

function parseWeek(param: string | undefined): number {
  const week = Number(param);
  return Number.isInteger(week) && week >= 1 && week <= LAST_WEEK ? week : 1;
}

function WeekStatus({ week, dirty }: { week: AdminWeek; dirty: boolean }) {
  const { t } = useTranslation();
  if (dirty) return <StatusDot tone="watch">{t("weeks.unsaved")}</StatusDot>;
  if (week.status === "published" && week.publishedAt) {
    return (
      <StatusDot>
        {t("weeks.publishedOn", { date: formatDate(week.publishedAt) })}
      </StatusDot>
    );
  }
  return <StatusDot tone="muted">{t("weeks.notPublished")}</StatusDot>;
}

interface WeekEditorProps {
  week: AdminWeek;
  summaries: AdminWeekSummary[] | undefined;
  onSelect: (week: number) => void;
}

function WeekEditor({ week, summaries, onSelect }: WeekEditorProps) {
  const { t } = useTranslation();
  const publish = usePublishWeek();
  const handleApiError = useApiErrorHandler();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pendingWeek, setPendingWeek] = useState<number | null>(null);
  const schema = useMemo(() => makeSchema(t), [t]);
  const form = useForm<PublishWeekInput>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(week),
  });
  const { isDirty } = form.formState;
  const content = useWatch({ control: form.control }) as PublishWeekInput;

  const select = (target: number) => {
    if (target === week.week) return;
    if (isDirty) setPendingWeek(target);
    else onSelect(target);
  };

  const onSubmit = async (values: PublishWeekInput) => {
    try {
      const saved = await publish.mutateAsync({
        week: week.week,
        input: values,
      });
      form.reset(toFormValues(saved));
      toast({ title: t("weeks.published", { week: week.week }) });
    } catch (error) {
      handleApiError(error, {
        setError: form.setError,
        fields: [
          "size",
          "lengthCm",
          "weightG",
          "baby",
          "mother",
          "tip",
          "symptoms",
        ],
      });
    }
  };

  return (
    <>
      <PageHeader
        title={t("weeks.title", { week: week.week })}
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPreviewOpen(true)}
            >
              {t("weeks.preview")}
            </Button>
            <Button
              size="sm"
              type="submit"
              form={FORM_ID}
              loading={publish.isPending}
            >
              {t("weeks.publish")}
            </Button>
          </>
        }
      />
      <WeekChips selected={week.week} summaries={summaries} onSelect={select} />
      <RHFForm
        id={FORM_ID}
        form={form}
        onSubmit={onSubmit}
        className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]"
      >
        <Card className="flex flex-col gap-3.5">
          <RHFTextarea name="baby" label={t("weeks.baby")} rows={3} />
          <RHFTextarea name="mother" label={t("weeks.mother")} rows={3} />
          <RHFInput name="tip" label={t("weeks.tip")} />
          <Controller
            control={form.control}
            name="symptoms"
            render={({ field, fieldState }) => (
              <FieldChrome
                htmlFor="week-symptoms"
                label={t("weeks.symptoms")}
                hint={t("weeks.symptomsHint")}
                error={fieldState.error?.message}
                errorId="week-symptoms-error"
              >
                <TagInput
                  id="week-symptoms"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={t("weeks.symptomsPlaceholder")}
                  invalid={Boolean(fieldState.error)}
                />
              </FieldChrome>
            )}
          />
        </Card>
        <Card className="flex flex-col gap-3.5">
          <RHFInput
            name="size"
            label={t("weeks.size")}
            hint={t("weeks.sizeHint")}
          />
          <Controller
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <ImageUpload
                value={field.value}
                onChange={field.onChange}
                folder="weeks"
                alt={t("weeks.imageAlt", { week: week.week })}
              />
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <RHFInput
              name="lengthCm"
              numeric
              label={t("weeks.length")}
              suffix="cm"
            />
            <RHFInput
              name="weightG"
              numeric
              label={t("weeks.weight")}
              suffix="g"
            />
          </div>
          <WeekStatus week={week} dirty={isDirty} />
        </Card>
      </RHFForm>
      <WeekPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        week={week.week}
        content={content}
      />
      <ConfirmDialog
        open={pendingWeek !== null}
        onOpenChange={(open) => !open && setPendingWeek(null)}
        title={t("weeks.discardTitle")}
        description={t("weeks.discardBody", { week: week.week })}
        confirmLabel={t("weeks.discard")}
        destructive
        onConfirm={() => {
          if (pendingWeek !== null) onSelect(pendingWeek);
          setPendingWeek(null);
        }}
      />
    </>
  );
}

export default function WeeklyContent() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const selected = parseWeek(useParams().week);
  const { data: summaries } = useWeeks();
  const { data: week } = useWeek(selected);
  const goTo = (target: number) => navigate(routes.adminWeek(target));

  if (!week || week.week !== selected) {
    return (
      <>
        <PageHeader title={t("weeks.title", { week: selected })} />
        <WeekChips selected={selected} summaries={summaries} onSelect={goTo} />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-[420px] rounded-card bg-paper/70" />
          <Skeleton className="h-[420px] rounded-card bg-paper/70" />
        </div>
      </>
    );
  }

  return (
    <WeekEditor
      key={week.week}
      week={week}
      summaries={summaries}
      onSelect={goTo}
    />
  );
}
