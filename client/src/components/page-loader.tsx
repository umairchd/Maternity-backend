import { useTranslation } from "react-i18next";

function Spinner() {
  return (
    <div className="size-7 animate-spin rounded-full border-[3px] border-blossom-200 border-t-brand" />
  );
}

export function PageLoader() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas">
      <div className="flex flex-col items-center gap-3">
        <Spinner />
        <p className="text-sm text-muted">{t("common.loading")}</p>
      </div>
    </div>
  );
}

export function ContentLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner />
    </div>
  );
}
