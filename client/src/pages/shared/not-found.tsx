import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { AuthLayout } from "./auth/AuthLayout";

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <AuthLayout title={t("notFound.title")} subtitle={t("notFound.body")}>
      <Button asChild className="w-full">
        <Link to={routes.home}>{t("notFound.home")}</Link>
      </Button>
    </AuthLayout>
  );
}
