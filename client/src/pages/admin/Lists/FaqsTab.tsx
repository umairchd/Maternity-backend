import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { CircleHelp, Plus } from "lucide-react";
import { Card, EmptyState } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { FormDialog } from "@/components/FormDialog";
import { RHFForm, RHFInput, RHFTextarea } from "@/components/form";
import { moveItem, ReorderButtons } from "@/components/ReorderButtons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  faqInputSchema,
  type AdminFaq,
  type FaqInput,
} from "@shared/validators/lists";
import { useDeleteFaq, useFaqs, useReorderFaqs, useSaveFaq } from "./api/lists";
import { RowActions } from "./RowActions";
import { useListActions } from "./useListActions";

function FaqDialog({
  faq,
  onClose,
}: {
  faq: AdminFaq | "new";
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveFaq();
  const { run } = useListActions();
  const existing = faq === "new" ? null : faq;
  const defaultValues = useMemo<FaqInput>(
    () => ({
      question: existing?.question ?? "",
      answer: existing?.answer ?? "",
    }),
    [existing]
  );
  const form = useForm<FaqInput>({
    resolver: zodResolver(faqInputSchema),
    defaultValues,
  });
  const onSubmit = async (input: FaqInput) => {
    if (await run(() => save.mutateAsync({ id: existing?.id, input })))
      onClose();
  };
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(existing ? "lists.faqs.edit" : "lists.faqs.add")}
      formId="faq-form"
      busy={save.isPending}
    >
      <RHFForm
        id="faq-form"
        form={form}
        onSubmit={onSubmit}
        className="flex flex-col gap-3.5 pb-2"
      >
        <RHFInput name="question" label={t("lists.faqs.question")} />
        <RHFTextarea name="answer" label={t("lists.faqs.answer")} rows={6} />
      </RHFForm>
    </FormDialog>
  );
}

export function FaqsTab() {
  const { t } = useTranslation();
  const { data: faqs, isLoading } = useFaqs();
  const remove = useDeleteFaq();
  const reorder = useReorderFaqs();
  const { editing, setEditing, deleting, setDeleting, run, handleApiError } =
    useListActions<AdminFaq>();

  const move = (index: number, offset: -1 | 1) =>
    faqs &&
    reorder.mutate(
      moveItem(faqs, index, offset).map((faq) => faq.id),
      { onError: (e) => handleApiError(e) }
    );

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{t("lists.faqs.intro")}</p>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus />
          {t("lists.faqs.add")}
        </Button>
      </div>
      <Card className="p-0 sm:p-0">
        {isLoading ? (
          <Skeleton className="m-5 h-40" />
        ) : !faqs?.length ? (
          <EmptyState icon={CircleHelp} title={t("lists.faqs.empty")} />
        ) : (
          <ul>
            {faqs.map((faq, index) => (
              <li
                key={faq.id}
                className="flex items-start gap-2 border-t border-line px-4 py-3.5 first:border-t-0"
              >
                <ReorderButtons
                  index={index}
                  count={faqs.length}
                  onMove={(o) => move(index, o)}
                  disabled={reorder.isPending}
                />
                <div className="min-w-0 flex-1 px-1">
                  <p className="font-medium">{faq.question}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">
                    {faq.answer}
                  </p>
                </div>
                <RowActions
                  onEdit={() => setEditing(faq)}
                  onDelete={() => setDeleting(faq)}
                />
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editing && <FaqDialog faq={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("lists.faqs.deleteTitle")}
        description={deleting?.question ?? ""}
        confirmLabel={t("common.delete")}
        destructive
        onConfirm={() =>
          deleting &&
          void run(() => remove.mutateAsync(deleting.id), t("common.deleted"))
        }
      />
    </>
  );
}
