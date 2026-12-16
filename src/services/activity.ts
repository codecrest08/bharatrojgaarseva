import { connectDB } from "@/lib/db/mongoose";
import { ActivityLog, Notification } from "@/models";

export async function logActivity(input: {
  adminId?: string;
  action: string;
  module?: string;
  entityId?: string;
  meta?: Record<string, unknown>;
  ip?: string;
}) {
  try {
    await connectDB();
    await ActivityLog.create({
      admin: input.adminId,
      action: input.action,
      module: input.module || "",
      entityId: input.entityId || "",
      meta: input.meta,
      ip: input.ip || "",
    });
  } catch {
    // never block primary workflows
  }
}

export async function createNotification(input: {
  title: string;
  message: string;
  href?: string;
  type?: string;
}) {
  try {
    await connectDB();
    await Notification.create({
      title: input.title,
      message: input.message,
      href: input.href || "",
      type: input.type || "info",
    });
  } catch {
    // ignore
  }
}
