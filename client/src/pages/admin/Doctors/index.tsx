import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Hospital, MapPin, Phone, Plus } from "lucide-react";
import {
  Card,
  Chip,
  EmptyState,
  IconCircle,
  StatusDot,
} from "@/components/Card";
import { PageHeader } from "@/components/PageHeader";
import { Pagination } from "@/components/Pagination";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { initialsOf } from "@/lib/format";
import type { AdminDoctor } from "@shared/validators/doctors";
import { useDoctors, useSetDoctorActive } from "./api/doctors";
import { DoctorDialog } from "./DoctorDialog";

type ActiveFilter = "all" | "active" | "inactive";

export default function Doctors() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ActiveFilter>("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminDoctor | "new" | null>(null);
  const q = useDebouncedValue(search.trim(), 300);
  const { data, isLoading } = useDoctors({
    q: q || undefined,
    active: filter === "all" ? undefined : filter === "active",
    page,
    limit: 20,
  });
  const setActive = useSetDoctorActive();
  const handleApiError = useApiErrorHandler();

  const toggle = async (doctor: AdminDoctor, active: boolean) => {
    try {
      await setActive.mutateAsync({ id: doctor.id, active });
      toast({
        title: t(active ? "doctors.activated" : "doctors.deactivated", {
          name: doctor.name,
        }),
      });
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <>
      <PageHeader
        title={t("doctors.title")}
        actions={
          <>
            <SearchField
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder={t("doctors.search")}
              className="w-full sm:w-[240px]"
            />
            <Button size="sm" onClick={() => setEditing("new")}>
              <Plus />
              {t("doctors.add")}
            </Button>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", "active", "inactive"] as const).map((value) => (
          <Chip
            key={value}
            selected={filter === value}
            onClick={() => {
              setFilter(value);
              setPage(1);
            }}
          >
            {t(`doctors.filters.${value}`)}
          </Chip>
        ))}
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-48 rounded-card bg-paper/70" />
          ))}
        </div>
      ) : !data?.items.length ? (
        <Card>
          <EmptyState
            icon={Hospital}
            title={t("doctors.empty")}
            body={t("doctors.emptyBody")}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((doctor) => (
            <Card
              key={doctor.id}
              className={
                doctor.active ? "flex flex-col" : "flex flex-col opacity-75"
              }
            >
              <div className="flex items-start gap-3">
                {doctor.photoUrl ? (
                  <img
                    src={doctor.photoUrl}
                    alt=""
                    className="size-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <IconCircle size={48}>
                    {initialsOf(doctor.name.replace(/^Dr\.?\s*/i, ""))}
                  </IconCircle>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{doctor.name}</p>
                  <p className="truncate text-sm text-muted">
                    {[doctor.specialty, doctor.qualification]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-1 flex-col gap-1.5 text-[13px] text-ink-2">
                {doctor.clinic && (
                  <p className="font-medium text-ink">{doctor.clinic}</p>
                )}
                <p className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted" />
                  {[doctor.address, doctor.city].filter(Boolean).join(", ")}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="size-3.5 shrink-0 text-muted" />
                  <span dir="ltr">{doctor.phone}</span>
                </p>
                {doctor.timings && (
                  <p className="text-muted">{doctor.timings}</p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <label className="flex items-center gap-2">
                  <Switch
                    checked={doctor.active}
                    onCheckedChange={(active) => void toggle(doctor, active)}
                    aria-label={t("doctors.activeLabel", { name: doctor.name })}
                  />
                  <StatusDot tone={doctor.active ? "normal" : "muted"}>
                    {t(doctor.active ? "doctors.active" : "doctors.inactive")}
                  </StatusDot>
                </label>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditing(doctor)}
                >
                  {t("common.edit")}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Pagination meta={data?.pagination} onPage={setPage} />
      {editing && (
        <DoctorDialog doctor={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
