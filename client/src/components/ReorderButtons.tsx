import { useTranslation } from "react-i18next";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "./ui/button";

export function moveItem<T>(
  items: readonly T[],
  index: number,
  offset: -1 | 1
): T[] {
  const target = index + offset;
  if (target < 0 || target >= items.length) return [...items];
  const next = [...items];
  const [item] = next.splice(index, 1);
  if (item !== undefined) next.splice(target, 0, item);
  return next;
}

interface ReorderButtonsProps {
  index: number;
  count: number;
  onMove: (offset: -1 | 1) => void;
  disabled?: boolean;
}

export function ReorderButtons({
  index,
  count,
  onMove,
  disabled,
}: ReorderButtonsProps) {
  const { t } = useTranslation();
  return (
    <div className="flex shrink-0 gap-0.5">
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={disabled || index === 0}
        onClick={() => onMove(-1)}
        aria-label={t("common.moveUp")}
      >
        <ArrowUp />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={disabled || index === count - 1}
        onClick={() => onMove(1)}
        aria-label={t("common.moveDown")}
      >
        <ArrowDown />
      </Button>
    </div>
  );
}
