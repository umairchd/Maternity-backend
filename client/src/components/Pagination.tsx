import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "@/types";
import { Button } from "./ui/button";

interface PaginationProps {
  meta: PaginationMeta | undefined;
  onPage: (page: number) => void;
}

export function Pagination({ meta, onPage }: PaginationProps) {
  const { t } = useTranslation();
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted">
      <span>
        {t("common.pageOf", { page: meta.page, total: meta.totalPages })}
      </span>
      <div className="flex gap-2">
        <Button
          size="icon-sm"
          variant="secondary"
          disabled={!meta.hasPreviousPage}
          onClick={() => onPage(meta.page - 1)}
          aria-label={t("common.previousPage")}
        >
          <ChevronLeft className="rtl:-scale-x-100" />
        </Button>
        <Button
          size="icon-sm"
          variant="secondary"
          disabled={!meta.hasNextPage}
          onClick={() => onPage(meta.page + 1)}
          aria-label={t("common.nextPage")}
        >
          <ChevronRight className="rtl:-scale-x-100" />
        </Button>
      </div>
    </div>
  );
}
