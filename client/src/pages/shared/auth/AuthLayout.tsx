import type { ReactNode } from "react";
import { Brand } from "@/components/AdminShell";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[linear-gradient(135deg,#ffbad7_0%,#f7d8e0_40%,#e4cff0_70%,#ffb5d0_100%)] px-4 py-10">
      <div className="w-full max-w-[400px] rounded-card bg-paper p-6 shadow-float sm:p-8">
        <Brand className="mb-8" />
        <h1 className="text-[26px] font-medium leading-tight">{title}</h1>
        {subtitle && (
          <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>
        )}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
