"use server";

import { requireAdminAction } from "@/lib/admin/auth";
import { isObjectId } from "@/lib/admin/resource-utils";
import { retryEmail } from "@/lib/email/mailer";

export async function retryEmailDelivery(id: string) {
  try {
    await requireAdminAction("email_logs", "edit");
    if (!isObjectId(id)) return { ok: false as const, error: "Invalid email log." };
    return await retryEmail(id);
  } catch (error) {
    console.error("Could not retry email delivery:", error);
    return { ok: false as const, error: "Could not retry this email. Please try again." };
  }
}
