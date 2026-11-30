import { useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { z } from "zod";
import { RHFForm, RHFInput } from "@/components/form";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { useLogin } from "../api/auth";
import { AuthLayout } from "../AuthLayout";

const makeSchema = (t: TFunction) =>
  z.object({
    email: z.string().trim().toLowerCase().email(t("errors.email")),
    password: z.string().min(1, t("errors.required")),
  });
type LoginForm = z.infer<ReturnType<typeof makeSchema>>;

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();
  const handleApiError = useApiErrorHandler();
  const schema = useMemo(() => makeSchema(t), [t]);
  const form = useForm<LoginForm>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginForm) => {
    try {
      await login.mutateAsync(values);
      const from = (location.state as { from?: { pathname?: string } } | null)
        ?.from?.pathname;
      navigate(from ?? routes.adminDashboard, { replace: true });
    } catch (error) {
      handleApiError(error, {
        setError: form.setError,
        fields: ["email", "password"],
      });
    }
  };

  return (
    <AuthLayout title={t("auth.loginTitle")} subtitle={t("auth.loginSubtitle")}>
      <RHFForm form={form} onSubmit={onSubmit} className="flex flex-col gap-4">
        <RHFInput
          name="email"
          type="email"
          label={t("auth.email")}
          autoComplete="email"
          autoFocus
        />
        <RHFInput
          name="password"
          isPassword
          label={t("auth.password")}
          autoComplete="current-password"
        />
        <Link
          to={routes.forgotPassword}
          className="-mt-1 self-end text-[13px] text-brand-press hover:underline"
        >
          {t("auth.forgotLink")}
        </Link>
        <Button type="submit" loading={login.isPending} className="mt-2 w-full">
          {t("auth.signIn")}
        </Button>
      </RHFForm>
    </AuthLayout>
  );
}
