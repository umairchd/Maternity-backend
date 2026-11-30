import { prisma } from "../../../db";
import { logger } from "../../../utils/logger";
import { sendMail } from "../../../utils/mailer";
import { sendPush } from "../push/push.service";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export async function sendPasswordResetEmail(
  email: string,
  link: string,
  validFor: string
): Promise<void> {
  const text = [
    "We received a request to reset your Maternity password.",
    "",
    `Open this link to choose a new password (it works for ${validFor}):`,
    link,
    "",
    "If you didn't ask for this, you can ignore this email. Your password won't change.",
  ].join("\n");
  const html = `<div style="font-family:Inter,Arial,sans-serif;color:#1a1416;line-height:1.5">
<p>We received a request to reset your Maternity password.</p>
<p><a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#ff577e;color:#fff;text-decoration:none">Choose a new password</a></p>
<p style="color:#6e5a5c;font-size:13px">The link works for ${escapeHtml(validFor)}. If you didn't ask for this, you can ignore this email.</p>
</div>`;
  try {
    await sendMail({
      to: email,
      subject: "Reset your Maternity password",
      text,
      html,
    });
  } catch (err) {
    logger.error("Password reset email failed", {
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

export async function deliverAnnouncement(
  announcementId: string
): Promise<void> {
  const claimed = await prisma.announcement.updateMany({
    where: { id: announcementId, status: { in: ["queued", "sending"] } },
    data: { status: "sending" },
  });
  if (claimed.count === 0) return;

  const announcement = await prisma.announcement.findUniqueOrThrow({
    where: { id: announcementId },
  });
  const devices = await prisma.device.findMany({
    where: {
      announcements: true,
      user: { status: "active", role: "member" },
    },
    select: { token: true },
  });

  const result = await sendPush(
    devices.map((device) => device.token),
    {
      title: announcement.title,
      body: announcement.message,
      data: { type: "announcement", announcementId },
    }
  );

  if (result.invalidTokens.length > 0) {
    await prisma.device.deleteMany({
      where: { token: { in: result.invalidTokens } },
    });
  }

  await prisma.announcement.update({
    where: { id: announcementId },
    data: {
      status: devices.length === 0 || result.delivered > 0 ? "sent" : "failed",
      recipients: devices.length,
      delivered: result.delivered,
      failed: result.failed,
      sentAt: new Date(),
    },
  });
}
