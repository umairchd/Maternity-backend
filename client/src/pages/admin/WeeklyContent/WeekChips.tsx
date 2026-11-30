import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Chip } from "@/components/Card";
import { FIRST_WEEK, LAST_WEEK } from "@shared/constants";
import type { AdminWeekSummary } from "@shared/validators/weeks";

const WEEKS = Array.from(
  { length: LAST_WEEK - FIRST_WEEK + 1 },
  (_, i) => FIRST_WEEK + i
);

interface WeekChipsProps {
  selected: number;
  summaries: AdminWeekSummary[] | undefined;
  onSelect: (week: number) => void;
}

export function WeekChips({ selected, summaries, onSelect }: WeekChipsProps) {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement>(null);
  const drafts = new Set(
    summaries?.filter((s) => s.status === "draft").map((s) => s.week)
  );

  useEffect(() => {
    const chip = listRef.current?.querySelector<HTMLElement>(
      `[data-week="${selected}"]`
    );
    chip?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: "smooth",
    });
  }, [selected]);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={t("weeks.chooseWeek")}
      className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8"
    >
      {WEEKS.map((week) => (
        <Chip
          key={week}
          role="tab"
          data-week={week}
          aria-selected={week === selected}
          selected={week === selected}
          onClick={() => onSelect(week)}
          className="gap-1.5"
        >
          {t("weeks.week", { week })}
          {drafts.has(week) && (
            <span
              className="size-1.5 rounded-full bg-warning"
              aria-label={t("weeks.draft")}
            />
          )}
        </Chip>
      ))}
    </div>
  );
}
