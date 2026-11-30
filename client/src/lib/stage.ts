import type { TFunction } from "i18next";
import { todayISO } from "@shared/utils/dates";
import { stageSummary, type StageInput } from "@shared/utils/pregnancy";

export function describeStage(t: TFunction, input: StageInput): string {
  const summary = stageSummary(input, todayISO());
  if (summary.stage === "pregnancy")
    return t("stage.pregnancyWeek", { week: summary.week });
  if (summary.stage === "postpartum") {
    return t(`stage.postpartum.${summary.age.unit}`, {
      count: summary.age.count,
    });
  }
  return t("stage.setup");
}
