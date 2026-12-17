"use server";

import { connectDB } from "@/lib/db/mongoose";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { contactEnquirySchema } from "@/lib/validations/candidate";
import { ContactEnquiry } from "@/models";
import { createNotification } from "@/services/activity";
import { emailContactNotification } from "@/services/emails";

export type ContactSubmitResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function submitContactEnquiry(formData: FormData): Promise<ContactSubmitResult> {
  const ip = await getClientIp();
  const limited = rateLimit(`contact-form:${ip}`, 8, 60_000);
  if (!limited.success) {
    return { ok: false as const, error: "Too many attempts. Please try again shortly." };
  }

  const submissionKey = String(formData.get("submissionKey") || "");
  const parsed = contactEnquirySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Invalid form data",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0] || ""), issue.message])
      ),
    };
  }
  if (!/^[\da-f-]{36}$/i.test(submissionKey)) {
    return { ok: false as const, error: "Please refresh the form and try again." };
  }

  try {
    await connectDB();
    const existing = await ContactEnquiry.findOne({ submissionKey }).select("_id").lean();
    if (existing) return { ok: true as const };
  } catch (error) {
    console.error("Could not check contact enquiry idempotency key:", error);
    return { ok: false as const, error: "The enquiry service is temporarily unavailable." };
  }

  try {
    await ContactEnquiry.create({ ...parsed.data, submissionKey });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      const existing = await ContactEnquiry.findOne({ submissionKey }).select("_id").lean();
      if (existing) return { ok: true as const };
    }
    console.error("Could not save contact enquiry:", error);
    return { ok: false as const, error: "Failed to submit enquiry. Please try again." };
  }

  try {
    await createNotification({
      title: "New contact enquiry",
      message: `${parsed.data.name}: ${parsed.data.subject || "General enquiry"}`,
      href: "/admin/enquiries",
      type: "enquiry",
    });
  } catch (error) {
    console.error("Contact enquiry saved, but notification failed:", error);
  }
  try {
    await emailContactNotification({
      name: parsed.data.name,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
  } catch (error) {
    console.error("Contact enquiry saved, but email notification failed:", error);
  }
  return { ok: true as const };
}
