"use server";

import { connectDB } from "@/lib/db/mongoose";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { employerRegistrationSchema } from "@/lib/validations/candidate";
import { EmployerRequest } from "@/models";
import { createNotification } from "@/services/activity";
import { emailEmployerReceived } from "@/services/emails";

export async function submitEmployerRegistration(formData: FormData) {
  const ip = await getClientIp();
  const limited = rateLimit(`employer-register:${ip}`, 6, 60_000);
  if (!limited.success) {
    return { ok: false as const, error: "Too many attempts. Please try again shortly." };
  }

  const parsed = employerRegistrationSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message || "Invalid form data" };
  }

  try {
    await connectDB();
    const request = await EmployerRequest.create(parsed.data);
    await createNotification({
      title: "New employer request",
      message: `${request.companyName} submitted an employer enquiry`,
      href: "/admin/employers",
      type: "employer",
    });
    await emailEmployerReceived({
      companyName: request.companyName,
      contactPerson: request.contactPerson,
      email: request.email,
    });
    return { ok: true as const, id: String(request._id) };
  } catch {
    return { ok: false as const, error: "Submission failed. Please try again." };
  }
}
