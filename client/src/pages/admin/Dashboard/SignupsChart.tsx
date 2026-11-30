import { useTranslation } from "react-i18next";
import { Card, CardHeader } from "@/components/Card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatNumber, formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Dashboard } from "@shared/validators/adminMembers";

const PLOT_HEIGHT = 220;
const LABEL_SPACE = 26;

export function SignupsChart({ weeks }: { weeks: Dashboard["signupsByWeek"] }) {
  const { t } = useTranslation();
  const max = Math.max(1, ...weeks.map((week) => week.count));
  const last = weeks.length - 1;

  return (
    <Card>
      <CardHeader
        title={t("dashboard.signupsTitle")}
        aside={
          <span className="text-xs text-muted">
            {t("dashboard.lastWeeks", { count: weeks.length })}
          </span>
        }
      />
      <div
        className="flex items-end gap-2 border-b border-line px-1.5 sm:gap-[18px]"
        style={{ height: PLOT_HEIGHT }}
        aria-hidden
      >
        {weeks.map((week, index) => (
          <Tooltip key={week.weekStart}>
            <TooltipTrigger asChild>
              <div className="group flex h-full flex-1 cursor-default flex-col items-center justify-end gap-1.5">
                <span className="text-xs text-muted">
                  {formatNumber(week.count)}
                </span>
                <div
                  className={cn(
                    "w-full rounded-t-[10px] rounded-b-[4px] transition-[filter] group-hover:brightness-95",
                    index === last ? "bg-brand" : "bg-blossom-200"
                  )}
                  style={{
                    height: Math.max(
                      4,
                      (week.count / max) * (PLOT_HEIGHT - LABEL_SPACE)
                    ),
                  }}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {t("dashboard.signupsTooltip", {
                count: week.count,
                week: formatShortDate(week.weekStart),
              })}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div className="flex gap-2 px-1.5 pt-2 sm:gap-[18px]" aria-hidden>
        {weeks.map((week, index) => (
          <span
            key={week.weekStart}
            className={cn(
              "min-w-0 flex-1 whitespace-nowrap text-center text-[10px] sm:text-xs",
              index === last ? "font-medium text-ink" : "text-muted"
            )}
          >
            {formatShortDate(week.weekStart)}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{t("dashboard.signupsTitle")}</caption>
        <thead>
          <tr>
            <th scope="col">{t("dashboard.weekOf")}</th>
            <th scope="col">{t("dashboard.newUsers")}</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.weekStart}>
              <td>{formatShortDate(week.weekStart)}</td>
              <td>{week.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
