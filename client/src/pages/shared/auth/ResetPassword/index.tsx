import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { z } from "zod";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { RHFForm, RHFInput } from "@/components/form";
import { IconCircle } from "@/components/Card";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { useResetPassword } from "../api/auth";
import { AuthLayout } from "../AuthLayout";

const makeSchema = (t: TFunction) =>
  z
    .object({
      password: z
        .string()
        .min(8, t("errors.passwordLength"))
        .max(128)
        .refine(
          (v) => /[A-Za-z]/.test(v) && /\d/.test(v),
          t("errors.passwordMix")
        ),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, {
      message: t("errors.passwordMatch"),
      path: ["confirm"],
    });
type ResetForm = z.infer<ReturnType<typeof makeSchema>>;

export default function ResetPassword() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const reset = useResetPassword();
  const handleApiError = useApiErrorHandler();
  const [done, setDone] = useState(false);
  const schema = useMemo(() => makeSchema(t), [t]);
  const form = useForm<ResetForm>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = async (values: ResetForm) => {
    try {
      await reset.mutateAsync({ token, password: values.password });
      setDone(true);
    } catch (error) {
      handleApiError(error, { setError: form.setError, fields: ["password"] });
    }
  };

  if (!token) {
    return (
      <AuthLayout title={t("auth.resetInvalidTitle")}>
        <div className="flex items-start gap-3 rounded-field bg-rose-50 p-4">
          <IconCircle icon={TriangleAlert} />
          <p className="text-sm leading-relaxed text-ink-2">
            {t("auth.resetInvalidBody")}
          </p>
        </div>
      </AuthLayout>
    );
  }

  if (done) {
    return (
      <AuthLayout title={t("auth.resetDoneTitle")}>
        <div className="flex items-start gap-3 rounded-field bg-rose-50 p-4">
          <IconCircle icon={CircleCheck} />
          <p className="text-sm leading-relaxed text-ink-2">
            {t("auth.resetDoneBody")}
          </p>
        </div>
        <Link
          to={routes.login}
          className="mt-6 block text-center text-[13px] text-brand-press hover:underline"
        >
          {t("auth.adminSignIn")}
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={t("auth.resetTitle")} subtitle={t("auth.resetSubtitle")}>
      <RHFForm form={form} onSubmit={onSubmit} className="flex flex-col gap-4">
        <RHFInput
          name="password"
          isPassword
          label={t("auth.newPassword")}
          hint={t("auth.passwordHint")}
          autoComplete="new-password"
          autoFocus
        />
        <RHFInput
          name="confirm"
          isPassword
          label={t("auth.confirmPassword")}
          autoComplete="new-password"
        />
        <Button type="submit" loading={reset.isPending} className="mt-2 w-full">
          {t("auth.savePassword")}
        </Button>
      </RHFForm>
    </AuthLayout>
  );
}
