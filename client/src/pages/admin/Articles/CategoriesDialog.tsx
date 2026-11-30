import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Plus, Trash2, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { moveItem, ReorderButtons } from "@/components/ReorderButtons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import type { AdminCategory } from "@shared/validators/articles";
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useReorderCategories,
  useUpdateCategory,
} from "./api/articles";

function CategoryRow({
  category,
  index,
  count,
  onMove,
  onDelete,
}: {
  category: AdminCategory;
  index: number;
  count: number;
  onMove: (offset: -1 | 1) => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  const update = useUpdateCategory();
  const handleApiError = useApiErrorHandler();
  const [title, setTitle] = useState(category.title);
  const dirty = title.trim() !== category.title;

  const save = async (input: { title?: string; afterBirth?: boolean }) => {
    try {
      await update.mutateAsync({ id: category.id, input });
    } catch (error) {
      handleApiError(error);
      setTitle(category.title);
    }
  };

  return (
    <li className="flex flex-wrap items-center gap-2 border-t border-line py-2.5 first:border-t-0">
      <ReorderButtons index={index} count={count} onMove={onMove} />
      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className="h-9 min-w-0 flex-1 basis-40"
        aria-label={t("articles.categoryTitle")}
      />
      {dirty && (
        <>
          <Button
            size="icon-sm"
            variant="soft"
            onClick={() => void save({ title: title.trim() })}
            aria-label={t("common.save")}
          >
            <Check />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={() => setTitle(category.title)}
            aria-label={t("common.cancel")}
          >
            <X />
          </Button>
        </>
      )}
      <label className="flex items-center gap-2 text-xs text-muted">
        <Switch
          checked={category.afterBirth}
          onCheckedChange={(afterBirth) => void save({ afterBirth })}
        />
        {t("articles.afterBirth")}
      </label>
      <span className="w-16 text-end text-xs text-muted">
        {t("articles.articleCount", { count: category.articleCount })}
      </span>
      <Button
        size="icon-sm"
        variant="ghost"
        onClick={onDelete}
        aria-label={t("common.delete")}
      >
        <Trash2 />
      </Button>
    </li>
  );
}

export function CategoriesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const { data: categories = [] } = useCategories();
  const create = useCreateCategory();
  const remove = useDeleteCategory();
  const reorder = useReorderCategories();
  const handleApiError = useApiErrorHandler();
  const [newTitle, setNewTitle] = useState("");
  const [toDelete, setToDelete] = useState<AdminCategory | null>(null);

  const add = async () => {
    if (!newTitle.trim()) return;
    try {
      await create.mutateAsync({ title: newTitle.trim(), afterBirth: false });
      setNewTitle("");
    } catch (error) {
      handleApiError(error);
    }
  };

  const move = (index: number, offset: -1 | 1) =>
    reorder.mutate(
      moveItem(categories, index, offset).map((c) => c.id),
      {
        onError: (error) => handleApiError(error),
      }
    );

  const deleteCategory = async () => {
    if (!toDelete) return;
    try {
      await remove.mutateAsync(toDelete.id);
      toast({ title: t("articles.categoryDeleted") });
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t("common.close")} className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("articles.categoriesTitle")}</DialogTitle>
          <DialogDescription>{t("articles.categoriesBody")}</DialogDescription>
        </DialogHeader>
        <DialogBody className="pb-6">
          <ul>
            {categories.map((category, index) => (
              <CategoryRow
                key={`${category.id}-${category.title}`}
                category={category}
                index={index}
                count={categories.length}
                onMove={(offset) => move(index, offset)}
                onDelete={() => setToDelete(category)}
              />
            ))}
          </ul>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void add();
            }}
          >
            <Input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder={t("articles.newCategory")}
              className="h-10"
              maxLength={60}
            />
            <Button
              type="submit"
              size="sm"
              loading={create.isPending}
              disabled={!newTitle.trim()}
            >
              <Plus />
              {t("common.add")}
            </Button>
          </form>
        </DialogBody>
      </DialogContent>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(value) => !value && setToDelete(null)}
        title={t("articles.deleteCategoryTitle")}
        description={t("articles.deleteCategoryBody", {
          title: toDelete?.title ?? "",
        })}
        confirmLabel={t("common.delete")}
        destructive
        onConfirm={() => void deleteCategory()}
      />
    </Dialog>
  );
}
