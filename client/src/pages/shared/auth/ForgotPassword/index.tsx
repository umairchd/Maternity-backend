import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { z } from "zod";
import { MailCheck } from "lucide-react";
import { RHFForm, RHFInput } from "@/components/form";
import { IconCircle } from "@/components/Card";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { useForgotPassword } from "../api/auth";
import { AuthLayout } from "../AuthLayout";

const makeSchema = (t: TFunction) =>
  z.object({ email: z.string().trim().toLowerCase().email(t("errors.email")) });
type ForgotForm = z.infer<ReturnType<typeof makeSchema>>;

export default function ForgotPassword() {
  const { t } = useTranslation();
  const forgot = useForgotPassword();
  const handleApiError = useApiErrorHandler();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const schema = useMemo(() => makeSchema(t), [t]);
  const form = useForm<ForgotForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotForm) => {
    try {
      await forgot.mutateAsync(values);
      setSentTo(values.email);
    } catch (error) {
      handleApiError(error, { setError: form.setError, fields: ["email"] });
    }
  };

  if (sentTo) {
    return (
      <AuthLayout title={t("auth.resetSentTitle")}>
        <div className="flex items-start gap-3 rounded-field bg-rose-50 p-4">
          <IconCircle icon={MailCheck} />
          <p className="text-sm leading-relaxed text-ink-2">
            {t("auth.resetSentBody", { email: sentTo })}
          </p>
        </div>
        <Button asChild variant="secondary" className="mt-6 w-full">
          <Link to={routes.login}>{t("auth.backToSignIn")}</Link>
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={t("auth.forgotTitle")}
      subtitle={t("auth.forgotSubtitle")}
    >
      <RHFForm form={form} onSubmit={onSubmit} className="flex flex-col gap-4">
        <RHFInput
          name="email"
          type="email"
          label={t("auth.email")}
          autoComplete="email"
          autoFocus
        />
        <Button
          type="submit"
          loading={forgot.isPending}
          className="mt-2 w-full"
        >
          {t("auth.sendLink")}
        </Button>
        <Link
          to={routes.login}
          className="self-center text-[13px] text-brand-press hover:underline"
        >
          {t("auth.backToSignIn")}
        </Link>
      </RHFForm>
    </AuthLayout>
  );
}
