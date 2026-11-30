import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Lightbulb, Plus } from "lucide-react";
import { Card, EmptyState } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { FormDialog } from "@/components/FormDialog";
import { RHFForm, RHFSwitch, RHFTextarea } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  tipInputSchema,
  type AdminTip,
  type TipInput,
} from "@shared/validators/lists";
import { useDeleteTip, useSaveTip, useTips } from "./api/lists";
import { RowActions } from "./RowActions";
import { useListActions } from "./useListActions";

function TipDialog({
  tip,
  onClose,
}: {
  tip: AdminTip | "new";
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveTip();
  const { run } = useListActions();
  const existing = tip === "new" ? null : tip;
  const defaultValues = useMemo<TipInput>(
    () => ({ text: existing?.text ?? "", active: existing?.active ?? true }),
    [existing]
  );
  const form = useForm<TipInput>({
    resolver: zodResolver(tipInputSchema),
    defaultValues,
  });
  const onSubmit = async (input: TipInput) => {
    if (await run(() => save.mutateAsync({ id: existing?.id, input })))
      onClose();
  };
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(existing ? "lists.tips.edit" : "lists.tips.add")}
      formId="tip-form"
      busy={save.isPending}
    >
      <RHFForm
        id="tip-form"
        form={form}
        onSubmit={onSubmit}
        className="flex flex-col gap-4 pb-2"
      >
        <RHFTextarea name="text" label={t("lists.tips.text")} rows={3} />
        <RHFSwitch
          name="active"
          label={t("lists.tips.active")}
          description={t("lists.tips.activeHint")}
        />
      </RHFForm>
    </FormDialog>
  );
}

export function TipsTab() {
  const { t } = useTranslation();
  const { data: tips, isLoading } = useTips();
  const save = useSaveTip();
  const remove = useDeleteTip();
  const { editing, setEditing, deleting, setDeleting, run } =
    useListActions<AdminTip>();
  const activeCount = tips?.filter((tip) => tip.active).length ?? 0;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {t("lists.tips.intro", { count: activeCount })}
        </p>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus />
          {t("lists.tips.add")}
        </Button>
      </div>
      <Card className="p-0 sm:p-0">
        {isLoading ? (
          <Skeleton className="m-5 h-40" />
        ) : !tips?.length ? (
          <EmptyState icon={Lightbulb} title={t("lists.tips.empty")} />
        ) : (
          <ul>
            {tips.map((tip) => (
              <li
                key={tip.id}
                className="flex items-center gap-3 border-t border-line px-5 py-3 first:border-t-0"
              >
                <Switch
                  checked={tip.active}
                  onCheckedChange={(active) =>
                    void run(() =>
                      save.mutateAsync({
                        id: tip.id,
                        input: { text: tip.text, active },
                      })
                    )
                  }
                  aria-label={t("lists.tips.active")}
                />
                <p
                  className={
                    tip.active
                      ? "min-w-0 flex-1 text-sm"
                      : "min-w-0 flex-1 text-sm text-muted line-through"
                  }
                >
                  {tip.text}
                </p>
                <RowActions
                  onEdit={() => setEditing(tip)}
                  onDelete={() => setDeleting(tip)}
                />
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editing && <TipDialog tip={editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("lists.tips.deleteTitle")}
        description={deleting?.text ?? ""}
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
