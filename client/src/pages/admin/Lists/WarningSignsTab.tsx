import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Plus, TriangleAlert } from "lucide-react";
import { Card, CardHeader, EmptyState, IconCircle } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { FormDialog } from "@/components/FormDialog";
import { RHFForm, RHFInput, RHFSelect, RHFTextarea } from "@/components/form";
import { moveItem, ReorderButtons } from "@/components/ReorderButtons";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WARNING_ICONS, type WarningStage } from "@shared/constants";
import {
  warningSignInputSchema,
  type AdminWarningSign,
  type WarningSignInput,
} from "@shared/validators/lists";
import {
  useDeleteWarningSign,
  useReorderWarningSigns,
  useSaveWarningSign,
  useWarningSigns,
} from "./api/lists";
import { RowActions } from "./RowActions";
import { useListActions } from "./useListActions";
import { WARNING_ICON_GLYPHS } from "./warningIcons";

type Editing = AdminWarningSign | { stage: WarningStage };

function SignDialog({
  sign,
  stages,
  onClose,
}: {
  sign: Editing;
  stages: readonly WarningStage[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveWarningSign();
  const { run } = useListActions();
  const existing = "id" in sign ? sign : null;
  const defaultValues = useMemo<WarningSignInput>(
    () => ({
      stage: sign.stage,
      title: existing?.title ?? "",
      detail: existing?.detail ?? "",
      icon: existing?.icon ?? "alert",
    }),
    [sign, existing]
  );
  const form = useForm<WarningSignInput>({
    resolver: zodResolver(warningSignInputSchema),
    defaultValues,
  });
  const onSubmit = async (input: WarningSignInput) => {
    if (await run(() => save.mutateAsync({ id: existing?.id, input })))
      onClose();
  };
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(existing ? "lists.signs.edit" : "lists.signs.add")}
      formId="sign-form"
      busy={save.isPending}
    >
      <RHFForm
        id="sign-form"
        form={form}
        onSubmit={onSubmit}
        className="flex flex-col gap-3.5 pb-2"
      >
        {stages.length > 1 && (
          <RHFSelect
            name="stage"
            label={t("lists.signs.stage")}
            placeholder={t("lists.signs.stage")}
            options={stages.map((stage) => ({
              value: stage,
              label: t(`lists.signs.stages.${stage}`),
            }))}
          />
        )}
        <RHFInput name="title" label={t("lists.signs.title")} />
        <RHFTextarea name="detail" label={t("lists.signs.detail")} rows={3} />
        <RHFSelect
          name="icon"
          label={t("lists.signs.icon")}
          placeholder={t("lists.signs.icon")}
          options={WARNING_ICONS.map((icon) => ({
            value: icon,
            label: t(`lists.signs.icons.${icon}`),
          }))}
        />
      </RHFForm>
    </FormDialog>
  );
}

function StageList({
  stage,
  signs,
  onEdit,
  onDelete,
}: {
  stage: WarningStage;
  signs: AdminWarningSign[];
  onEdit: (sign: Editing) => void;
  onDelete: (sign: AdminWarningSign) => void;
}) {
  const { t } = useTranslation();
  const reorder = useReorderWarningSigns();
  const { handleApiError } = useListActions();
  const move = (index: number, offset: -1 | 1) =>
    reorder.mutate(
      { stage, ids: moveItem(signs, index, offset).map((s) => s.id) },
      { onError: (e) => handleApiError(e) }
    );

  return (
    <Card>
      <CardHeader
        title={t(`lists.signs.stages.${stage}`)}
        aside={
          <Button size="sm" variant="soft" onClick={() => onEdit({ stage })}>
            <Plus />
            {t("lists.signs.add")}
          </Button>
        }
      />
      {signs.length === 0 ? (
        <EmptyState icon={TriangleAlert} title={t("lists.signs.empty")} />
      ) : (
        <ul>
          {signs.map((sign, index) => (
            <li
              key={sign.id}
              className="flex items-start gap-3 border-t border-line py-3 first:border-t-0"
            >
              <IconCircle icon={WARNING_ICON_GLYPHS[sign.icon]} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{sign.title}</p>
                {sign.detail && (
                  <p className="mt-0.5 text-sm text-muted">{sign.detail}</p>
                )}
              </div>
              <ReorderButtons
                index={index}
                count={signs.length}
                onMove={(o) => move(index, o)}
                disabled={reorder.isPending}
              />
              <RowActions
                onEdit={() => onEdit(sign)}
                onDelete={() => onDelete(sign)}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function WarningSignsTab({
  stages,
}: {
  stages: readonly WarningStage[];
}) {
  const { t } = useTranslation();
  const { data: signs, isLoading } = useWarningSigns();
  const remove = useDeleteWarningSign();
  const { editing, setEditing, deleting, setDeleting, run } =
    useListActions<Editing>();

  return (
    <>
      <p className="mb-4 text-sm text-muted">{t("lists.signs.intro")}</p>
      {isLoading ? (
        <Skeleton className="h-60 rounded-card bg-paper/70" />
      ) : (
        <div
          className={
            stages.length > 1
              ? "grid grid-cols-1 gap-4 xl:grid-cols-2"
              : "grid grid-cols-1 gap-4"
          }
        >
          {stages.map((stage) => (
            <StageList
              key={stage}
              stage={stage}
              signs={signs?.filter((sign) => sign.stage === stage) ?? []}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}
      {editing && editing !== "new" && (
        <SignDialog
          sign={editing}
          stages={stages}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("lists.signs.deleteTitle")}
        description={deleting && "title" in deleting ? deleting.title : ""}
        confirmLabel={t("common.delete")}
        destructive
        onConfirm={() =>
          deleting &&
          "id" in deleting &&
          void run(() => remove.mutateAsync(deleting.id), t("common.deleted"))
        }
      />
    </>
  );
}
