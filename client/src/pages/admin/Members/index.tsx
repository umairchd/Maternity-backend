import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Users } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { formatDate } from "@/lib/format";
import { describeStage } from "@/lib/stage";
import {
  MEMBER_STAGES,
  USER_STATUSES,
  type MemberStage,
  type UserStatus,
} from "@shared/constants";
import { useMembers } from "./api/members";
import { MemberDialog } from "./MemberDialog";

export default function Members() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState<UserStatus | undefined>();
  const [stage, setStage] = useState<MemberStage | undefined>();
  const [page, setPage] = useState(1);
  const q = useDebouncedValue(search.trim(), 300);
  const openId = params.get("member");

  const { data, isLoading } = useMembers({
    q: q || undefined,
    status,
    stage,
    page,
    limit: 20,
  });

  const openMember = (id: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (id) next.set("member", id);
        else next.delete("member");
        return next;
      },
      { replace: true }
    );

  const filter = <T,>(
    setter: (value: T | undefined) => void,
    value: T | undefined
  ) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title={t("members.title")}
        actions={
          <SearchField
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder={t("members.search")}
            className="w-full sm:w-[260px]"
          />
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Chip selected={!status} onClick={() => filter(setStatus, undefined)}>
          {t("members.allStatuses")}
        </Chip>
        {USER_STATUSES.map((value) => (
          <Chip
            key={value}
            selected={status === value}
            onClick={() => filter(setStatus, value)}
          >
            {t(`status.${value}`)}
          </Chip>
        ))}
        <span className="mx-1 h-5 w-px bg-line" aria-hidden />
        <Chip selected={!stage} onClick={() => filter(setStage, undefined)}>
          {t("members.allStages")}
        </Chip>
        {MEMBER_STAGES.map((value) => (
          <Chip
            key={value}
            selected={stage === value}
            onClick={() => filter(setStage, value)}
          >
            {t(`members.stages.${value}`)}
          </Chip>
        ))}
      </div>
      <Card className="p-0 sm:p-0">
        {isLoading ? (
          <div className="flex flex-col gap-3 p-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : !data?.items.length ? (
          <EmptyState
            icon={Users}
            title={t("members.empty")}
            body={t("members.emptyBody")}
          />
        ) : (
          <table className="w-full text-sm">
            <thead className="hidden text-start text-xs text-muted md:table-header-group">
              <tr>
                <th className="px-5 pb-2 pt-4 text-start font-normal">
                  {t("members.user")}
                </th>
                <th className="px-3 pb-2 pt-4 text-start font-normal">
                  {t("members.stage")}
                </th>
                <th className="px-3 pb-2 pt-4 text-start font-normal">
                  {t("members.joined")}
                </th>
                <th className="px-5 pb-2 pt-4 text-end font-normal">
                  {t("members.status")}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((member) => (
                <tr
                  key={member.id}
                  onClick={() => openMember(member.id)}
                  className="cursor-pointer border-t border-line transition-colors first:border-t-0 hover:bg-blossom-50 md:first:border-t"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <IconCircle>
                        {(member.name ?? member.email)[0]?.toUpperCase()}
                      </IconCircle>
                      <div className="min-w-0">
                        <button
                          type="button"
                          className="block max-w-full truncate text-start font-medium hover:text-brand-press"
                          onClick={(event) => {
                            event.stopPropagation();
                            openMember(member.id);
                          }}
                        >
                          {member.name ?? t("members.noName")}
                        </button>
                        <div className="truncate text-xs text-muted">
                          {member.email}
                        </div>
                        <div className="truncate text-xs text-muted md:hidden">
                          {describeStage(t, member)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-3 text-ink-2 md:table-cell">
                    {describeStage(t, member)}
                  </td>
                  <td className="hidden px-3 py-3 text-ink-2 md:table-cell">
                    {formatDate(member.createdAt)}
                  </td>
                  <td className="px-5 py-3 text-end">
                    <StatusDot
                      tone={member.status === "active" ? "normal" : "muted"}
                    >
                      {t(`status.${member.status}`)}
                    </StatusDot>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <Pagination meta={data?.pagination} onPage={setPage} />
      <MemberDialog memberId={openId} onClose={() => openMember(null)} />
    </>
  );
}
