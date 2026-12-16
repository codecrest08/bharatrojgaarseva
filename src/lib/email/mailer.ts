import nodemailer from "nodemailer";
import { connectDB } from "@/lib/db/mongoose";
import { isSmtpConfigured } from "@/lib/env";
import { EmailLog, SiteSettings } from "@/models";

export type EmailToggle =
  | "candidateRegistration"
  | "employerRegistration"
  | "jobApplication"
  | "eventRegistration"
  | "interviewScheduling"
  | "applicationStatus"
  | "employerDecision"
  | "contactNotification";

export function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getTransporter() {
  if (!isSmtpConfigured()) {
    throw new Error("SMTP is not configured");
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

type EmailSettings = {
  senderName?: string;
  senderEmail?: string;
  adminRecipients?: string[];
  toggles?: Partial<Record<EmailToggle, boolean>>;
};

export async function getEmailSettings(): Promise<EmailSettings> {
  try {
    await connectDB();
    const doc = await SiteSettings.findOne().select("email").lean();
    return ((doc as { email?: EmailSettings } | null)?.email as EmailSettings) || {};
  } catch {
    return {};
  }
}

export async function isEmailEnabled(toggle: EmailToggle) {
  const settings = await getEmailSettings();
  return settings.toggles?.[toggle] !== false;
}

async function deliver(logId: string, to: string, subject: string, html: string) {
  const settings = await getEmailSettings();
  const fromName = settings.senderName || process.env.SMTP_FROM_NAME || "Bharat Rojgar Seva";
  const fromEmail =
    process.env.SMTP_FROM_EMAIL || process.env.SMTP_EMAIL || settings.senderEmail || "";
  const log = await EmailLog.findById(logId);
  if (!log) return { ok: false as const, logId, error: "Log missing" };

  if (!isSmtpConfigured()) {
    log.status = "failed";
    log.error = "SMTP is not configured";
    await log.save();
    return { ok: false as const, logId, error: log.error as string };
  }
  try {
    await getTransporter().sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      html,
    });
    log.status = "sent";
    log.error = "";
    await log.save();
    return { ok: true as const, logId };
  } catch (error) {
    log.status = "failed";
    log.error = error instanceof Error ? error.message : "Email send failed";
    await log.save();
    return { ok: false as const, logId, error: log.error as string };
  }
}

/** Sends an email and records it in EmailLog. Never throws. */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  emailType: string;
  toggle?: EmailToggle;
  payload?: Record<string, unknown>;
}) {
  try {
    if (input.toggle && !(await isEmailEnabled(input.toggle))) {
      return { ok: false as const, logId: "", error: "Disabled in email settings", skipped: true };
    }
    await connectDB();
    const log = await EmailLog.create({
      recipient: input.to,
      subject: input.subject,
      emailType: input.emailType,
      status: "queued",
      attempts: 1,
      html: input.html,
      payload: input.payload,
    });
    return await deliver(log._id.toString(), input.to, input.subject, input.html);
  } catch (error) {
    return {
      ok: false as const,
      logId: "",
      error: error instanceof Error ? error.message : "Email failed",
    };
  }
}

/** Notify the configured admin recipients (falls back to SMTP_ADMIN_EMAIL env). */
export async function sendAdminEmail(input: {
  subject: string;
  html: string;
  emailType: string;
  toggle?: EmailToggle;
  payload?: Record<string, unknown>;
}) {
  const settings = await getEmailSettings();
  const recipients = new Set<string>(settings.adminRecipients || []);
  if (process.env.ADMIN_NOTIFICATION_EMAIL) recipients.add(process.env.ADMIN_NOTIFICATION_EMAIL);
  const results = [];
  for (const to of recipients) {
    results.push(await sendEmail({ ...input, to }));
  }
  return results;
}

export async function retryEmail(logId: string) {
  await connectDB();
  const log = await EmailLog.findById(logId);
  if (!log) return { ok: false as const, error: "Email log not found" };
  if (!log.html) return { ok: false as const, error: "No stored content to resend" };
  if (log.status === "sent") return { ok: false as const, error: "This email has already been delivered." };
  if ((log.attempts || 0) >= 5) return { ok: false as const, error: "Maximum email retry attempts reached." };
  log.attempts = (log.attempts || 0) + 1;
  log.status = "queued";
  await log.save();
  return deliver(logId, log.recipient, log.subject, log.html);
}

export function baseEmailTemplate(title: string, bodyHtml: string) {
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#FAFAF9;font-family:Arial,sans-serif;color:#111827;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:24px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #E5E7EB;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background:#EA580C;color:#fff;padding:20px 24px;font-size:20px;font-weight:bold;">
              Bharat Rojgar Seva
            </td>
          </tr>
          <tr>
            <td style="padding:24px;">
              <h1 style="margin:0 0 12px;font-size:22px;">${escapeHtml(title)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px;background:#FFFBF2;color:#64748B;font-size:12px;">
              &copy; ${new Date().getFullYear()} Bharat Rojgar Seva
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
