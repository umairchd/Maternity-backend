import { useTranslation } from "react-i18next";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RowActions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex shrink-0 gap-0.5">
      <Button
        size="icon-sm"
        variant="ghost"
        onClick={onEdit}
        aria-label={t("common.edit")}
      >
        <Pencil />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        onClick={onDelete}
        aria-label={t("common.delete")}
      >
        <Trash2 />
      </Button>
    </div>
  );
}
