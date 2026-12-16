"use server";

import { candidateRegistrationSchema } from "@/lib/validations/candidate";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { registerCandidate } from "@/services/candidates";
import { applyToJob, registerForEvent } from "@/services/applications";
import { connectDB } from "@/lib/db/mongoose";
import { Candidate } from "@/models";

export async function submitCandidateRegistration(formData: FormData) {
  const ip = await getClientIp();
  const limited = rateLimit(`candidate-register:${ip}`, 8, 60_000);
  if (!limited.success) {
    return { ok: false as const, error: "Too many attempts. Please try again shortly." };
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = candidateRegistrationSchema.safeParse({
    ...raw,
    willingToRelocate: raw.willingToRelocate === "on" || raw.willingToRelocate === "true",
    consentAccepted: raw.consentAccepted === "on" || raw.consentAccepted === "true" ? true : false,
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message || "Invalid form data" };
  }

  try {
    await connectDB();
    const existing = await Candidate.findOne({
      mobile: parsed.data.mobile,
      isDeleted: { $ne: true },
    })
      .select("registrationId")
      .lean();
    if (existing) {
      return {
        ok: false as const,
        error:
          "This mobile number is already registered. Use your registration ID to apply for jobs, or contact support.",
      };
    }

    const candidate = await registerCandidate(parsed.data);

    // Optional follow-up actions requested during registration.
    const jobSlug = String(raw.jobSlug || "");
    const eventId = parsed.data.selectedEvent || "";
    let applied: string | undefined;
    let registeredEvent: string | undefined;
    if (jobSlug) {
      try {
        const application = await applyToJob({
          candidateId: String(candidate._id),
          jobSlug,
        });
        applied = application.jobTitle;
      } catch {
        // registration succeeded; applying can be retried from the job page
      }
    }
    if (eventId) {
      try {
        const reg = await registerForEvent({ candidateId: String(candidate._id), eventId });
        registeredEvent = reg.registrationId;
      } catch {
        // ignore
      }
    }

    return {
      ok: true as const,
      registrationId: candidate.registrationId as string,
      name: candidate.fullName as string,
      applied,
      eventRegistrationId: registeredEvent,
    };
  } catch {
    return { ok: false as const, error: "Registration failed. Please try again." };
  }
}
