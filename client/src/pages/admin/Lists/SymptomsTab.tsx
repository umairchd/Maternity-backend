import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, Stethoscope } from "lucide-react";
import { Card, EmptyState } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { FormDialog } from "@/components/FormDialog";
import { RHFForm, RHFInput, RHFSwitch } from "@/components/form";
import { moveItem, ReorderButtons } from "@/components/ReorderButtons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  symptomInputSchema,
  type AdminSymptom,
  type SymptomInput,
} from "@shared/validators/lists";
import {
  useDeleteSymptom,
  useReorderSymptoms,
  useSaveSymptom,
  useSymptoms,
} from "./api/lists";
import { RowActions } from "./RowActions";
import { useListActions } from "./useListActions";

function SymptomDialog({
  symptom,
  onClose,
}: {
  symptom: AdminSymptom | "new";
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveSymptom();
  const { handleApiError } = useListActions();
  const existing = symptom === "new" ? null : symptom;
  const defaultValues = useMemo<SymptomInput>(
    () => ({ label: existing?.label ?? "", active: existing?.active ?? true }),
    [existing]
  );
  const form = useForm<SymptomInput>({
    resolver: zodResolver(symptomInputSchema),
    defaultValues,
  });
  const onSubmit = async (input: SymptomInput) => {
    try {
      await save.mutateAsync({ id: existing?.id, input });
      onClose();
    } catch (error) {
      handleApiError(error, { setError: form.setError, fields: ["label"] });
    }
  };
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(existing ? "lists.symptoms.edit" : "lists.symptoms.add")}
      formId="symptom-form"
      busy={save.isPending}
    >
      <RHFForm
        id="symptom-form"
        form={form}
        onSubmit={onSubmit}
        className="flex flex-col gap-4 pb-2"
      >
        <RHFInput name="label" label={t("lists.symptoms.label")} />
        <RHFSwitch
          name="active"
          label={t("lists.symptoms.active")}
          description={t("lists.symptoms.activeHint")}
        />
      </RHFForm>
    </FormDialog>
  );
}

export function SymptomsTab() {
  const { t } = useTranslation();
  const { data: symptoms, isLoading } = useSymptoms();
  const save = useSaveSymptom();
  const remove = useDeleteSymptom();
  const reorder = useReorderSymptoms();
  const { editing, setEditing, deleting, setDeleting, run, handleApiError } =
    useListActions<AdminSymptom>();

  const move = (index: number, offset: -1 | 1) =>
    symptoms &&
    reorder.mutate(
      moveItem(symptoms, index, offset).map((s) => s.id),
      { onError: (e) => handleApiError(e) }
    );

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{t("lists.symptoms.intro")}</p>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus />
          {t("lists.symptoms.add")}
        </Button>
      </div>
      <Card className="p-0 sm:p-0">
        {isLoading ? (
          <Skeleton className="m-5 h-40" />
        ) : !symptoms?.length ? (
          <EmptyState icon={Stethoscope} title={t("lists.symptoms.empty")} />
        ) : (
          <ul className="grid md:grid-cols-2">
            {symptoms.map((symptom, index) => (
              <li
                key={symptom.id}
                className="flex items-center gap-2 border-t border-line px-4 py-2.5 md:[&:nth-child(-n+2)]:border-t-0 max-md:first:border-t-0"
              >
                <ReorderButtons
                  index={index}
                  count={symptoms.length}
                  onMove={(o) => move(index, o)}
                  disabled={reorder.isPending}
                />
                <span
                  className={
                    symptom.active
                      ? "min-w-0 flex-1 truncate text-sm"
                      : "min-w-0 flex-1 truncate text-sm text-muted line-through"
                  }
                >
                  {symptom.label}
                </span>
                <Switch
                  checked={symptom.active}
                  onCheckedChange={(active) =>
                    void run(() =>
                      save.mutateAsync({
                        id: symptom.id,
                        input: { label: symptom.label, active },
                      })
                    )
                  }
                  aria-label={t("lists.symptoms.active")}
                />
                <RowActions
                  onEdit={() => setEditing(symptom)}
                  onDelete={() => setDeleting(symptom)}
                />
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editing && (
        <SymptomDialog symptom={editing} onClose={() => setEditing(null)} />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("lists.symptoms.deleteTitle")}
        description={t("lists.symptoms.deleteBody", {
          label: deleting?.label ?? "",
        })}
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
