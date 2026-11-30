import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LogOut } from "lucide-react";
import { useAuthStore } from "@/pages/shared/auth/auth.store";
import { useLogout } from "@/pages/shared/auth/api/auth";
import { initialsOf } from "@/lib/format";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

function AccountMenu() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-blossom-200 text-sm font-medium text-brand-press transition-shadow hover:shadow-soft"
        aria-label={t("account.menu")}
      >
        {initialsOf(user?.name ?? user?.email ?? "")}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>
          <span className="block text-sm font-medium text-ink">
            {user?.name}
          </span>
          <span className="block truncate">{user?.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => logout.mutate()}>
          <LogOut />
          {t("account.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="mb-[22px] flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="min-w-0 flex-1">
        <h1 className="text-[22px] font-medium leading-tight sm:text-[26px]">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && (
        <div className="order-3 flex w-full flex-wrap items-center gap-3 sm:order-2 sm:w-auto sm:justify-end">
          {actions}
        </div>
      )}
      <div className="order-2 sm:order-3">
        <AccountMenu />
      </div>
    </div>
  );
}
