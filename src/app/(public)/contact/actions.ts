"use server";

import { connectDB } from "@/lib/db/mongoose";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { contactEnquirySchema } from "@/lib/validations/candidate";
import { ContactEnquiry } from "@/models";
import { createNotification } from "@/services/activity";
import { emailContactNotification } from "@/services/emails";

export async function submitContactEnquiry(formData: FormData) {
  const ip = await getClientIp();
  const limited = rateLimit(`contact-form:${ip}`, 8, 60_000);
  if (!limited.success) {
    return { ok: false as const, error: "Too many attempts. Please try again shortly." };
  }

  const parsed = contactEnquirySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message || "Invalid form data" };
  }

  try {
    await connectDB();
    await ContactEnquiry.create(parsed.data);
    await createNotification({
      title: "New contact enquiry",
      message: `${parsed.data.name}: ${parsed.data.subject || "General enquiry"}`,
      href: "/admin/enquiries",
      type: "enquiry",
    });
    await emailContactNotification({
      name: parsed.data.name,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Failed to submit enquiry. Please try again." };
  }
}
