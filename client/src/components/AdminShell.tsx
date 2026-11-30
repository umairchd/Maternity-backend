import { Suspense, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Baby,
  CalendarDays,
  CircleHelp,
  Hospital,
  LayoutDashboard,
  Menu,
  Newspaper,
  Send,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import { ContentLoader } from "./page-loader";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";

interface NavItem {
  to: string;
  match: string;
  icon: LucideIcon;
  labelKey: string;
}

const NAV: NavItem[] = [
  {
    to: routes.adminDashboard,
    match: routes.adminDashboard,
    icon: LayoutDashboard,
    labelKey: "nav.dashboard",
  },
  {
    to: routes.adminMembers,
    match: routes.adminMembers,
    icon: Users,
    labelKey: "nav.users",
  },
  {
    to: routes.adminWeeks,
    match: routes.adminWeeks,
    icon: CalendarDays,
    labelKey: "nav.weeklyContent",
  },
  {
    to: routes.adminArticles,
    match: routes.adminArticles,
    icon: Newspaper,
    labelKey: "nav.articles",
  },
  {
    to: routes.adminLists,
    match: routes.adminLists,
    icon: CircleHelp,
    labelKey: "nav.lists",
  },
  {
    to: routes.adminPostpartum,
    match: routes.adminPostpartum,
    icon: Baby,
    labelKey: "nav.postpartum",
  },
  {
    to: routes.adminDoctors,
    match: routes.adminDoctors,
    icon: Hospital,
    labelKey: "nav.doctors",
  },
  {
    to: routes.adminNotifications,
    match: routes.adminNotifications,
    icon: Send,
    labelKey: "nav.notifications",
  },
  {
    to: routes.adminSettings,
    match: routes.adminSettings,
    icon: Settings,
    labelKey: "nav.settings",
  },
];

export function Brand({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        "text-xl font-semibold leading-none tracking-[-0.01em] text-ink",
        className
      )}
    >
      {t("brand.name")}{" "}
      <span className="text-[13px] font-normal text-muted">
        {t("brand.admin")}
      </span>
    </div>
  );
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <nav className="flex flex-col gap-0.5">
      {NAV.map(({ to, match, icon: Icon, labelKey }) => {
        const active = pathname === match || pathname.startsWith(`${match}/`);
        return (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-field px-3 py-[11px] text-sm transition-colors",
              active
                ? "bg-brand-soft font-medium text-brand-press"
                : "text-ink-2 hover:bg-blossom-50 hover:text-ink"
            )}
          >
            <Icon className="size-[18px] shrink-0" />
            {t(labelKey)}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function AdminShell() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-canvas lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col overflow-y-auto border-e border-line bg-paper px-4 py-[26px] lg:flex">
        <Brand className="px-3 pb-[26px]" />
        <SidebarNav />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="inline-flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-brand-soft"
          aria-label={t("nav.openMenu")}
        >
          <Menu className="size-5" />
        </button>
      </header>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent
          closeLabel={t("common.close")}
          className="start-0 top-0 h-dvh max-h-dvh w-[280px] max-w-[85vw] translate-x-0 translate-y-0 rounded-none rounded-e-card px-4 py-[26px] data-[state=open]:slide-in-from-left lg:hidden"
        >
          <DialogTitle className="sr-only">{t("nav.menu")}</DialogTitle>
          <Brand className="px-3 pb-[26px]" />
          <SidebarNav onNavigate={() => setMenuOpen(false)} />
        </DialogContent>
      </Dialog>

      <main className="min-w-0 flex-1 px-4 py-5 sm:px-8 sm:py-6">
        <Suspense fallback={<ContentLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
