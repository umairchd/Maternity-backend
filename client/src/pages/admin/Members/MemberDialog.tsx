import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Ban, LockKeyhole, RotateCcw, Trash2 } from "lucide-react";
import { IconCircle, StatusDot } from "@/components/Card";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { formatDate, formatDateTime, initialsOf } from "@/lib/format";
import { describeStage } from "@/lib/stage";
import { useDeleteMember, useMember, useSetMemberStatus } from "./api/members";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-line py-2.5 text-sm first:border-t-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-end text-ink">{children}</dd>
    </div>
  );
}

interface MemberDialogProps {
  memberId: string | null;
  onClose: () => void;
}

export function MemberDialog({ memberId, onClose }: MemberDialogProps) {
  const { t } = useTranslation();
  const { data: member, isLoading } = useMember(memberId);
  const setStatus = useSetMemberStatus();
  const remove = useDeleteMember();
  const handleApiError = useApiErrorHandler();
  const [confirm, setConfirm] = useState<"block" | "delete" | null>(null);
  const none = t("common.none");

  const changeStatus = async (status: "active" | "blocked") => {
    if (!member) return;
    try {
      await setStatus.mutateAsync({ id: member.id, status });
      toast({
        title: t(
          status === "blocked" ? "members.blocked" : "members.unblocked"
        ),
      });
    } catch (error) {
      handleApiError(error);
    }
  };

  const deleteMember = async () => {
    if (!member) return;
    try {
      await remove.mutateAsync(member.id);
      toast({ title: t("members.deleted") });
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Dialog
      open={Boolean(memberId)}
      onOpenChange={(open) => !open && onClose()}
    >
      <DialogContent closeLabel={t("common.close")}>
        <DialogHeader>
          <DialogTitle>{t("members.detailTitle")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("members.privacyNote")}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {isLoading || !member ? (
            <Skeleton className="h-64" />
          ) : (
            <>
              <div className="mb-4 flex items-center gap-3">
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt=""
                    className="size-12 rounded-full object-cover"
                  />
                ) : (
                  <IconCircle size={48}>
                    {initialsOf(member.name ?? member.email)}
                  </IconCircle>
                )}
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {member.name ?? t("members.noName")}
                  </p>
                  <p className="truncate text-sm text-muted">{member.email}</p>
                </div>
              </div>
              <dl>
                <Row label={t("members.status")}>
                  <StatusDot
                    tone={member.status === "active" ? "normal" : "muted"}
                  >
                    {t(`status.${member.status}`)}
                  </StatusDot>
                </Row>
                <Row label={t("members.stage")}>{describeStage(t, member)}</Row>
                <Row label={t("members.dueDate")}>
                  {member.dueDate ? formatDate(member.dueDate) : none}
                </Row>
                {member.babyBirthDate && (
                  <Row label={t("members.baby")}>
                    {t("members.babyBorn", {
                      name: member.babyName ?? "",
                      date: formatDate(member.babyBirthDate),
                    })}
                  </Row>
                )}
                <Row label={t("members.phone")}>{member.phone || none}</Row>
                <Row label={t("members.joined")}>
                  {formatDate(member.createdAt)}
                </Row>
                <Row label={t("members.lastActive")}>
                  {member.lastActiveAt
                    ? formatDateTime(member.lastActiveAt)
                    : none}
                </Row>
                <Row label={t("members.consent")}>
                  {member.consentAcceptedAt
                    ? formatDate(member.consentAcceptedAt)
                    : none}
                </Row>
                <Row label={t("members.devices")}>{member.devices}</Row>
              </dl>
              <p className="mt-4 flex items-start gap-2 rounded-field bg-rose-50 p-3 text-xs leading-relaxed text-ink-2">
                <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-brand-press" />
                {t("members.privacyNote")}
              </p>
            </>
          )}
        </DialogBody>
        {member && (
          <DialogFooter>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirm("delete")}
              className="text-danger sm:me-auto"
            >
              <Trash2 />
              {t("members.delete")}
            </Button>
            {member.status === "active" ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirm("block")}
                loading={setStatus.isPending}
              >
                <Ban />
                {t("members.block")}
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void changeStatus("active")}
                loading={setStatus.isPending}
              >
                <RotateCcw />
                {t("members.unblock")}
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
      <ConfirmDialog
        open={confirm === "block"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={t("members.blockTitle")}
        description={t("members.blockBody")}
        confirmLabel={t("members.block")}
        destructive
        onConfirm={() => void changeStatus("blocked")}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={t("members.deleteTitle")}
        description={t("members.deleteBody", { email: member?.email ?? "" })}
        confirmLabel={t("members.deleteConfirm")}
        destructive
        onConfirm={() => void deleteMember()}
      />
    </Dialog>
  );
}
