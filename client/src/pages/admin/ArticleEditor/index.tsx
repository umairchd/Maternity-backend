import { useId, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Controller,
  useFieldArray,
  useForm,
  useFormContext,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { z } from "zod";
import {
  ArrowLeft,
  Bookmark,
  Eye,
  EyeOff,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/Card";
import {
  FieldChrome,
  RHFForm,
  RHFInput,
  RHFSelect,
  RHFTextarea,
} from "@/components/form";
import { ImageUpload } from "@/components/ImageUpload";
import { PageHeader } from "@/components/PageHeader";
import { ReorderButtons } from "@/components/ReorderButtons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { routes } from "@/config/routes";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { formatDate } from "@/lib/format";
import { legalParagraphs } from "@shared/utils/slug";
import {
  articleInputSchema,
  missingReviewerFields,
  type AdminArticle,
  type ArticleInput,
} from "@shared/validators/articles";
import { ArticleStatusBadge } from "../Articles/ArticleStatusBadge";
import {
  useArticle,
  useCategories,
  useCreateArticle,
  useSetArticleStatus,
  useUpdateArticle,
} from "../Articles/api/articles";

const makeSchema = (t: TFunction) =>
  articleInputSchema
    .extend({
      categoryId: z.string().min(1, t("articles.errors.category")),
      title: z.string().trim().min(3, t("articles.errors.title")).max(160),
    })
    .superRefine((input, ctx) => {
      for (const field of missingReviewerFields(
        input.reviewer,
        input.reviewedOn
      )) {
        ctx.addIssue({
          code: "custom",
          path: field.split("."),
          message: t("articles.errors.reviewer"),
        });
      }
    });

const EMPTY: ArticleInput = {
  categoryId: "",
  title: "",
  summary: "",
  imageUrl: null,
  readMinutes: 3,
  weeks: null,
  reviewer: { name: "", qualification: "" },
  reviewedOn: null,
  sections: [{ heading: "", paragraphs: [] }],
};

const toFormValues = (article: AdminArticle): ArticleInput => ({
  categoryId: article.categoryId,
  title: article.title,
  summary: article.summary,
  imageUrl: article.imageUrl,
  readMinutes: article.readMinutes,
  weeks: article.weeks,
  reviewer: article.reviewer,
  reviewedOn: article.reviewedOn,
  sections: article.sections.map((section) => ({
    heading: section.heading ?? "",
    paragraphs: section.paragraphs,
  })),
});

function ParagraphsField({ name }: { name: string }) {
  const { t } = useTranslation();
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <ParagraphsInput
          initial={(field.value as string[]).join("\n\n")}
          onChange={(text) => field.onChange(legalParagraphs(text))}
          error={fieldState.error?.message ?? fieldState.error?.root?.message}
          label={t("articles.sectionBody")}
          hint={t("articles.sectionBodyHint")}
        />
      )}
    />
  );
}

function ParagraphsInput({
  initial,
  onChange,
  error,
  label,
  hint,
}: {
  initial: string;
  onChange: (text: string) => void;
  error?: string;
  label: string;
  hint: string;
}) {
  const [text, setText] = useState(initial);
  const id = useId();
  return (
    <FieldChrome
      htmlFor={id}
      label={label}
      hint={hint}
      error={error}
      errorId={`${id}-error`}
    >
      <Textarea
        id={id}
        rows={6}
        value={text}
        aria-invalid={error ? true : undefined}
        onChange={(event) => {
          setText(event.target.value);
          onChange(event.target.value);
        }}
      />
    </FieldChrome>
  );
}

function SectionsField() {
  const { t } = useTranslation();
  const { control, formState } = useFormContext<ArticleInput>();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "sections",
  });
  const rootError =
    formState.errors.sections?.root?.message ??
    formState.errors.sections?.message;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] font-medium text-ink-2">
        {t("articles.sections")}
      </p>
      {fields.map((field, index) => (
        <div key={field.id} className="rounded-field border border-line p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted">
              {t("articles.sectionNumber", { number: index + 1 })}
            </span>
            <div className="flex items-center">
              <ReorderButtons
                index={index}
                count={fields.length}
                onMove={(offset) => move(index, index + offset)}
              />
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                disabled={fields.length === 1}
                onClick={() => remove(index)}
                aria-label={t("articles.removeSection")}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <RHFInput
              name={`sections.${index}.heading`}
              label={t("articles.sectionHeading")}
            />
            <ParagraphsField name={`sections.${index}.paragraphs`} />
          </div>
        </div>
      ))}
      {rootError && <p className="text-xs text-danger">{rootError}</p>}
      <Button
        type="button"
        variant="soft"
        size="sm"
        className="self-start"
        onClick={() => append({ heading: "", paragraphs: [] })}
      >
        <Plus />
        {t("articles.addSection")}
      </Button>
    </div>
  );
}

function WeeksField() {
  const { t } = useTranslation();
  const { control } = useFormContext<ArticleInput>();
  return (
    <Controller
      control={control}
      name="weeks"
      render={({ field, fieldState }) => {
        const [from, to] = field.value ?? [null, null];
        const update = (index: 0 | 1, raw: string) => {
          const next: [number | null, number | null] = [from, to];
          next[index] = raw === "" ? null : Number(raw);
          field.onChange(
            next[0] === null && next[1] === null
              ? null
              : [next[0] ?? 0, next[1] ?? next[0] ?? 0]
          );
        };
        return (
          <FieldChrome
            htmlFor="article-week-from"
            label={t("articles.weeks")}
            hint={t("articles.weeksHint")}
            error={
              fieldState.error?.message ??
              (fieldState.error ? t("articles.errors.weeks") : undefined)
            }
            errorId="article-weeks-error"
          >
            <div className="flex items-center gap-2">
              <Input
                id="article-week-from"
                type="number"
                min={1}
                max={42}
                value={from ?? ""}
                onChange={(event) => update(0, event.target.value)}
                placeholder={t("articles.from")}
                aria-label={t("articles.from")}
              />
              <span className="text-muted">–</span>
              <Input
                type="number"
                min={1}
                max={42}
                value={to ?? ""}
                onChange={(event) => update(1, event.target.value)}
                placeholder={t("articles.to")}
                aria-label={t("articles.to")}
              />
            </div>
          </FieldChrome>
        );
      }}
    />
  );
}

function ArticleForm({ article }: { article: AdminArticle | null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const create = useCreateArticle();
  const update = useUpdateArticle();
  const setStatus = useSetArticleStatus();
  const handleApiError = useApiErrorHandler();
  const schema = useMemo(() => makeSchema(t), [t]);
  const form = useForm<ArticleInput>({
    resolver: zodResolver(schema),
    defaultValues: article ? toFormValues(article) : EMPTY,
  });
  const busy = create.isPending || update.isPending || setStatus.isPending;

  const save = async (values: ArticleInput, publish: boolean) => {
    try {
      const saved = article
        ? await update.mutateAsync({ id: article.id, input: values })
        : await create.mutateAsync(values);
      if (publish && saved.status !== "published") {
        await setStatus.mutateAsync({ id: saved.id, status: "published" });
      }
      form.reset(values);
      toast({
        title: t(publish ? "articles.publishedToast" : "articles.savedToast"),
      });
      if (!article) navigate(routes.adminArticle(saved.id), { replace: true });
    } catch (error) {
      handleApiError(error, {
        setError: form.setError,
        fields: [
          "categoryId",
          "title",
          "summary",
          "readMinutes",
          "weeks",
          "reviewedOn",
          "sections",
        ],
      });
    }
  };

  const toggleVisibility = async () => {
    if (!article) return;
    const next = article.status === "published" ? "hidden" : "published";
    try {
      await setStatus.mutateAsync({ id: article.id, status: next });
      toast({
        title: t(`articles.statusChanged.${next}`, { title: article.title }),
      });
    } catch (error) {
      handleApiError(error);
    }
  };

  const status = article?.status ?? "draft";
  const submit = (publish: boolean) =>
    form.handleSubmit((values) => save(values, publish));

  return (
    <>
      <PageHeader
        title={article ? t("articles.editTitle") : t("articles.newTitle")}
        actions={
          <>
            <Button size="sm" variant="ghost" asChild>
              <Link to={routes.adminArticles}>
                <ArrowLeft className="rtl:-scale-x-100" />
                {t("articles.title")}
              </Link>
            </Button>
            {status === "draft" ? (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  onClick={submit(false)}
                >
                  {t("articles.saveDraft")}
                </Button>
                <Button size="sm" loading={busy} onClick={submit(true)}>
                  <Send />
                  {t("articles.publish")}
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void toggleVisibility()}
                >
                  {status === "published" ? <EyeOff /> : <Eye />}
                  {t(
                    status === "published" ? "articles.hide" : "articles.show"
                  )}
                </Button>
                <Button size="sm" loading={busy} onClick={submit(false)}>
                  {t("articles.saveChanges")}
                </Button>
              </>
            )}
          </>
        }
      />
      <RHFForm
        form={form}
        onSubmit={(values) => save(values, false)}
        className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]"
      >
        <Card className="flex flex-col gap-3.5">
          <RHFInput name="title" label={t("articles.titleField")} />
          <RHFTextarea name="summary" label={t("articles.summary")} rows={2} />
          <SectionsField />
        </Card>
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3.5">
            <RHFSelect
              name="categoryId"
              label={t("articles.category")}
              placeholder={t("articles.chooseCategory")}
              options={categories.map((c) => ({ value: c.id, label: c.title }))}
            />
            <Controller
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FieldChrome
                  htmlFor="article-image"
                  label={t("articles.image")}
                  errorId="article-image-error"
                >
                  <ImageUpload
                    value={field.value}
                    onChange={field.onChange}
                    folder="articles"
                    alt=""
                  />
                </FieldChrome>
              )}
            />
            <div className="grid grid-cols-[110px_1fr] gap-3">
              <RHFInput
                name="readMinutes"
                numeric
                label={t("articles.readMinutes")}
                suffix="min"
              />
              <WeeksField />
            </div>
          </Card>
          <Card className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <p className="text-[13px] font-medium text-ink-2">
                {t("articles.reviewedBy")}
              </p>
              <p className="text-[13px] text-ink-2">
                {t("articles.reviewedByHint")}
              </p>
            </div>
            <RHFInput name="reviewer.name" label={t("articles.reviewerName")} />
            <RHFInput
              name="reviewer.qualification"
              label={t("articles.reviewerQualification")}
            />
            <RHFInput
              name="reviewedOn"
              type="date"
              nullIfEmpty
              label={t("articles.reviewedOn")}
            />
            {article && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-2">
                <ArticleStatusBadge status={article.status} />
                <span>
                  {t("articles.updated", {
                    date: formatDate(article.updatedAt),
                  })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bookmark className="size-3.5" />
                  {t("articles.bookmarks", { count: article.bookmarks })}
                </span>
              </div>
            )}
          </Card>
        </div>
      </RHFForm>
    </>
  );
}

export default function ArticleEditor() {
  const { id } = useParams();
  const { data: article, isLoading } = useArticle(id);
  if (id && (isLoading || !article)) {
    return (
      <div className="grid grid-cols-1 gap-4 pt-16 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-[480px] rounded-card bg-paper/70" />
        <Skeleton className="h-[480px] rounded-card bg-paper/70" />
      </div>
    );
  }
  return <ArticleForm key={article?.id ?? "new"} article={article ?? null} />;
}
