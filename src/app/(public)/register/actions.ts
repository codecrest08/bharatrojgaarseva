"use server";

import { candidateRegistrationSchema } from "@/lib/validations/candidate";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { registerCandidate } from "@/services/candidates";
import { applyToJob, registerForEvent } from "@/services/applications";
import { connectDB } from "@/lib/db/mongoose";
import { Candidate } from "@/models";

type CandidateRegistrationResult =
  | {
      ok: true;
      registrationId: string;
      name: string;
      applied?: string;
      applicationId?: string;
      eventRegistrationId?: string;
    }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function submitCandidateRegistration(
  formData: FormData
): Promise<CandidateRegistrationResult> {
  const ip = await getClientIp();
  const limited = rateLimit(`candidate-register:${ip}`, 8, 60_000);
  if (!limited.success) {
    return { ok: false as const, error: "Too many attempts. Please try again shortly." };
  }

  const raw = Object.fromEntries(formData.entries());
  const parsed = candidateRegistrationSchema.safeParse({
    ...raw,
    submissionKey: raw.submissionKey,
    willingToRelocate: raw.willingToRelocate === "on" || raw.willingToRelocate === "true",
    consentAccepted: raw.consentAccepted === "on" || raw.consentAccepted === "true" ? true : false,
  });

  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Invalid form data",
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0] || ""), issue.message])
      ),
    };
  }

  try {
    await connectDB();
    const existingSubmission = parsed.data.submissionKey
      ? await Candidate.findOne({ submissionKey: parsed.data.submissionKey })
          .select("registrationId fullName")
          .lean()
      : null;
    if (!existingSubmission) {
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
    }

    let candidate = existingSubmission;
    if (!candidate) {
      try {
        candidate = await registerCandidate(parsed.data);
      } catch (error) {
        if (
          parsed.data.submissionKey &&
          error &&
          typeof error === "object" &&
          "code" in error &&
          error.code === 11000
        ) {
          candidate = await Candidate.findOne({ submissionKey: parsed.data.submissionKey })
            .select("registrationId fullName")
            .lean();
        }
        if (!candidate) throw error;
      }
    }

    // Optional follow-up actions requested during registration.
    const jobSlug = String(raw.jobSlug || "").trim().slice(0, 160);
    const eventId = parsed.data.selectedEvent || "";
    let applied: string | undefined;
    let applicationId: string | undefined;
    let registeredEvent: string | undefined;
    if (jobSlug) {
      try {
        const application = await applyToJob({
          candidateId: String(candidate._id),
          jobSlug,
        });
        applied = application.jobTitle;
        applicationId = application.applicationId;
      } catch (error) {
        console.error("Candidate profile saved, but vacancy application failed:", error);
        return {
          ok: false as const,
          error: "Your candidate profile was saved, but the vacancy application was not submitted. Please check the vacancy and try again.",
        };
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
      applicationId,
      eventRegistrationId: registeredEvent,
    };
  } catch {
    return { ok: false as const, error: "Registration failed. Please try again." };
  }
}
