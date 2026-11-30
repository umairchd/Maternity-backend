import { useMemo, useState } from "react";
import { useFieldArray, useForm, useFormContext } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import {
  ClipboardList,
  Luggage,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { Card, EmptyState, IconCircle, StatusDot } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { FormDialog } from "@/components/FormDialog";
import { RHFForm, RHFInput, RHFSelect, RHFSwitch } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CHECKLIST_ICONS, type ChecklistIcon } from "@shared/constants";
import {
  checklistInputSchema,
  type AdminChecklist,
  type ChecklistInput,
} from "@shared/validators/lists";
import {
  useChecklists,
  useDeleteChecklist,
  useSaveChecklist,
} from "./api/lists";
import { RowActions } from "./RowActions";
import { useListActions } from "./useListActions";

const ICONS: Record<ChecklistIcon, LucideIcon> = {
  bag: Luggage,
  essentials: ShoppingBag,
  clipboard: ClipboardList,
};

function GroupItems({ groupIndex }: { groupIndex: number }) {
  const { t } = useTranslation();
  const { control, register, formState } = useFormContext<ChecklistInput>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: `groups.${groupIndex}.items`,
  });
  const [draft, setDraft] = useState("");
  const itemErrors = formState.errors.groups?.[groupIndex]?.items;

  const add = () => {
    if (!draft.trim()) return;
    append({ label: draft.trim() });
    setDraft("");
  };

  return (
    <div className="mt-2 flex flex-col gap-1.5">
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-center gap-1.5">
          <Input
            {...register(`groups.${groupIndex}.items.${index}.label`)}
            className="h-9"
            aria-label={t("lists.checklists.item")}
            aria-invalid={itemErrors?.[index] ? true : undefined}
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={() => remove(index)}
            aria-label={t("common.delete")}
          >
            <X />
          </Button>
        </div>
      ))}
      <div className="flex items-center gap-1.5">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          placeholder={t("lists.checklists.newItem")}
          className="h-9 bg-paper"
        />
        <Button
          type="button"
          size="icon-sm"
          variant="soft"
          onClick={add}
          aria-label={t("common.add")}
        >
          <Plus />
        </Button>
      </div>
      {itemErrors?.message && (
        <p className="text-xs text-danger">{itemErrors.message}</p>
      )}
    </div>
  );
}

function GroupsField() {
  const { t } = useTranslation();
  const { control, formState } = useFormContext<ChecklistInput>();
  const { fields, append, remove } = useFieldArray({ control, name: "groups" });
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] font-medium text-ink-2">
        {t("lists.checklists.groups")}
      </p>
      {fields.map((field, index) => (
        <div key={field.id} className="rounded-field border border-line p-3">
          <div className="flex items-end gap-2">
            <RHFInput
              name={`groups.${index}.title`}
              label={t("lists.checklists.groupTitle")}
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => remove(index)}
              disabled={fields.length === 1}
              aria-label={t("lists.checklists.removeGroup")}
            >
              <Trash2 />
            </Button>
          </div>
          <GroupItems groupIndex={index} />
        </div>
      ))}
      {formState.errors.groups?.message && (
        <p className="text-xs text-danger">{formState.errors.groups.message}</p>
      )}
      <Button
        type="button"
        size="sm"
        variant="soft"
        className="self-start"
        onClick={() => append({ title: "", items: [] })}
      >
        <Plus />
        {t("lists.checklists.addGroup")}
      </Button>
    </div>
  );
}

function ChecklistDialog({
  checklist,
  onClose,
}: {
  checklist: AdminChecklist | "new";
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveChecklist();
  const { run } = useListActions();
  const existing = checklist === "new" ? null : checklist;
  const defaultValues = useMemo<ChecklistInput>(
    () => ({
      title: existing?.title ?? "",
      description: existing?.description ?? "",
      icon: existing?.icon ?? "clipboard",
      published: existing?.published ?? true,
      groups: existing?.groups ?? [{ title: "", items: [] }],
    }),
    [existing]
  );
  const form = useForm<ChecklistInput>({
    resolver: zodResolver(checklistInputSchema),
    defaultValues,
  });
  const onSubmit = async (input: ChecklistInput) => {
    if (await run(() => save.mutateAsync({ id: existing?.id, input })))
      onClose();
  };
  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(existing ? "lists.checklists.edit" : "lists.checklists.add")}
      description={t("lists.checklists.dialogBody")}
      formId="checklist-form"
      busy={save.isPending}
      className="max-w-2xl"
    >
      <RHFForm
        id="checklist-form"
        form={form}
        onSubmit={onSubmit}
        className="flex flex-col gap-3.5 pb-2"
      >
        <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
          <RHFInput name="title" label={t("lists.checklists.title")} />
          <RHFSelect
            name="icon"
            label={t("lists.checklists.icon")}
            placeholder={t("lists.checklists.icon")}
            options={CHECKLIST_ICONS.map((icon) => ({
              value: icon,
              label: t(`lists.checklists.icons.${icon}`),
            }))}
          />
        </div>
        <RHFInput
          name="description"
          label={t("lists.checklists.description")}
        />
        <RHFSwitch
          name="published"
          label={t("lists.checklists.published")}
          description={t("lists.checklists.publishedHint")}
        />
        <GroupsField />
      </RHFForm>
    </FormDialog>
  );
}

export function ChecklistsTab() {
  const { t } = useTranslation();
  const { data: checklists, isLoading } = useChecklists();
  const remove = useDeleteChecklist();
  const { editing, setEditing, deleting, setDeleting, run } =
    useListActions<AdminChecklist>();

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{t("lists.checklists.intro")}</p>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus />
          {t("lists.checklists.add")}
        </Button>
      </div>
      {isLoading ? (
        <Skeleton className="h-40 rounded-card bg-paper/70" />
      ) : !checklists?.length ? (
        <Card>
          <EmptyState
            icon={ClipboardList}
            title={t("lists.checklists.empty")}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {checklists.map((checklist) => {
            const items = checklist.groups.reduce(
              (sum, group) => sum + group.items.length,
              0
            );
            return (
              <Card key={checklist.id} className="flex flex-col">
                <div className="flex items-start gap-3">
                  <IconCircle icon={ICONS[checklist.icon]} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{checklist.title}</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {checklist.description}
                    </p>
                  </div>
                  <RowActions
                    onEdit={() => setEditing(checklist)}
                    onDelete={() => setDeleting(checklist)}
                  />
                </div>
                <div className="mt-4 flex items-center justify-between text-[13px] text-ink-2">
                  <span>
                    {t("lists.checklists.groupCount", {
                      count: checklist.groups.length,
                    })}{" "}
                    · {t("lists.checklists.itemCount", { count: items })}
                  </span>
                  <StatusDot tone={checklist.published ? "normal" : "muted"}>
                    {t(
                      checklist.published
                        ? "lists.checklists.live"
                        : "lists.checklists.hidden"
                    )}
                  </StatusDot>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {editing && (
        <ChecklistDialog checklist={editing} onClose={() => setEditing(null)} />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("lists.checklists.deleteTitle")}
        description={t("lists.checklists.deleteBody", {
          title: deleting?.title ?? "",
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
