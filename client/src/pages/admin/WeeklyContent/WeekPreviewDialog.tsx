import { useTranslation } from "react-i18next";
import { Ruler, Scale } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { PublishWeekInput } from "@shared/validators/weeks";

interface WeekPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  week: number;
  content: PublishWeekInput;
}

function Section({ title, body }: { title: string; body: string }) {
  if (!body) return null;
  return (
    <div className="rounded-[20px] border border-white/65 bg-white/55 p-4 backdrop-blur">
      <h3 className="text-[15px] font-medium">{title}</h3>
      <p className="mt-1.5 text-[13px] leading-[1.45] text-ink-2">{body}</p>
    </div>
  );
}

export function WeekPreviewDialog({
  open,
  onOpenChange,
  week,
  content,
}: WeekPreviewDialogProps) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={t("common.close")}
        className="max-w-[400px] bg-transparent shadow-none"
      >
        <DialogTitle className="sr-only">
          {t("weeks.previewTitle", { week })}
        </DialogTitle>
        <div className="mx-auto h-[min(760px,calc(100dvh-48px))] w-[360px] max-w-full overflow-hidden rounded-[44px] border-[10px] border-ink bg-[linear-gradient(180deg,#fde8ed_0%,#f7d0cb_30%,#eca39d_65%,#e66a8e_100%)] shadow-float">
          <div className="h-full overflow-y-auto px-4 pb-10 pt-12">
            <p className="text-xs text-ink-2">{t("weeks.previewEyebrow")}</p>
            <h2 className="text-[28px] font-normal leading-tight tracking-[-0.01em]">
              {t("weeks.week", { week })}
            </h2>
            <div className="mt-4 flex flex-col items-center rounded-[24px] border border-white/65 bg-white/55 p-5 text-center backdrop-blur">
              {content.imageUrl ? (
                <img
                  src={content.imageUrl}
                  alt=""
                  className="size-28 object-contain"
                />
              ) : (
                <span className="size-28 rounded-full bg-white/60" />
              )}
              {content.size && (
                <p className="mt-3 text-sm text-ink-2">
                  {t("weeks.previewSize", { size: content.size })}
                </p>
              )}
              <div className="mt-3 flex gap-4 text-[13px] text-ink-2">
                {content.lengthCm !== null && (
                  <span className="inline-flex items-center gap-1">
                    <Ruler className="size-3.5" />
                    {t("weeks.cm", { value: content.lengthCm })}
                  </span>
                )}
                {content.weightG !== null && (
                  <span className="inline-flex items-center gap-1">
                    <Scale className="size-3.5" />
                    {t("weeks.grams", { value: content.weightG })}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-3 flex flex-col gap-3">
              <Section title={t("weeks.previewBaby")} body={content.baby} />
              <Section title={t("weeks.previewMother")} body={content.mother} />
              {content.symptoms.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {content.symptoms.map((symptom) => (
                    <span
                      key={symptom}
                      className="rounded-pill bg-white/85 px-3 py-1 text-xs"
                    >
                      {symptom}
                    </span>
                  ))}
                </div>
              )}
              <Section title={t("weeks.previewTip")} body={content.tip} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
