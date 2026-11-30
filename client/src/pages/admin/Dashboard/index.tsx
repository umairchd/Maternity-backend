import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Baby, Heart, Sparkles, Users, type LucideIcon } from "lucide-react";
import { Card, IconCircle } from "@/components/Card";
import { PageHeader } from "@/components/PageHeader";
import { SearchField } from "@/components/SearchField";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { formatNumber } from "@/lib/format";
import { useDashboard } from "./api/dashboard";
import { NewestMembers } from "./NewestMembers";
import { SignupsChart } from "./SignupsChart";

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <Card>
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <span className="text-ink-2">{label}</span>
        <IconCircle icon={icon} />
      </div>
      <div className="text-[30px] font-medium leading-none">
        {formatNumber(value)}
      </div>
    </Card>
  );
}

function UserSearch() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(`${routes.adminMembers}?q=${encodeURIComponent(query.trim())}`);
  };
  return (
    <form onSubmit={submit} className="w-full sm:w-[260px]">
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={t("dashboard.searchUsers")}
      />
    </form>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { data, isLoading } = useDashboard();

  return (
    <>
      <PageHeader title={t("dashboard.title")} actions={<UserSearch />} />
      {isLoading || !data ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="h-[118px] rounded-card bg-paper/70"
              />
            ))}
          </div>
          <Skeleton className="h-[360px] rounded-card bg-paper/70" />
        </div>
      ) : (
        <>
          <div className="mb-[18px] grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t("dashboard.totalUsers")}
              value={data.totals.members}
              icon={Users}
            />
            <StatCard
              label={t("dashboard.newThisWeek")}
              value={data.totals.newThisWeek}
              icon={Sparkles}
            />
            <StatCard
              label={t("dashboard.pregnancy")}
              value={data.totals.pregnancy}
              icon={Baby}
            />
            <StatCard
              label={t("dashboard.postpartum")}
              value={data.totals.postpartum}
              icon={Heart}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.3fr_1fr]">
            <SignupsChart weeks={data.signupsByWeek} />
            <NewestMembers members={data.newestMembers} />
          </div>
        </>
      )}
    </>
  );
}
