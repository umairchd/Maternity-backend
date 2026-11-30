import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { UserRound } from "lucide-react";
import {
  Card,
  CardHeader,
  EmptyState,
  IconCircle,
  StatusDot,
} from "@/components/Card";
import { routes } from "@/config/routes";
import { describeStage } from "@/lib/stage";
import type { MemberSummary } from "@shared/validators/adminMembers";

export function NewestMembers({ members }: { members: MemberSummary[] }) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader
        title={t("dashboard.newestTitle")}
        aside={
          <Link
            to={routes.adminMembers}
            className="text-[13px] text-brand-press hover:underline"
          >
            {t("common.viewAll")}
          </Link>
        }
        className="mb-2"
      />
      {members.length === 0 ? (
        <EmptyState icon={UserRound} title={t("dashboard.noMembers")} />
      ) : (
        <ul>
          {members.map((member, index) => (
            <li
              key={member.id}
              className={index ? "border-t border-line" : undefined}
            >
              <Link
                to={`${routes.adminMembers}?member=${member.id}`}
                className="-mx-2 flex items-center gap-3 rounded-field px-2 py-2.5 hover:bg-blossom-50"
              >
                <IconCircle>
                  {(member.name ?? member.email)[0]?.toUpperCase()}
                </IconCircle>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">
                    {member.name ?? member.email}
                  </div>
                  <div className="truncate text-xs text-muted">
                    {describeStage(t, member)}
                  </div>
                </div>
                <StatusDot
                  tone={member.status === "active" ? "normal" : "muted"}
                >
                  {t(`status.${member.status}`)}
                </StatusDot>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
