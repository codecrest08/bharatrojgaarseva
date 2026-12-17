import { connectDB } from "@/lib/db/mongoose";
import { generateRegistrationId } from "@/lib/ids";
import { Candidate } from "@/models";
import type { CandidateRegistrationInput } from "@/lib/validations/candidate";
import { createNotification } from "@/services/activity";
import { emailCandidateRegistration } from "@/services/emails";

export async function registerCandidate(input: CandidateRegistrationInput) {
  await connectDB();

  const data = {
    fullName: input.fullName,
    mobile: input.mobile,
    whatsapp: input.whatsapp || input.mobile,
    email: input.email || "",
    dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
    state: input.state,
    district: input.district || "",
    city: input.city,
    currentLocation: input.currentLocation || "",
    highestQualification: input.highestQualification,
    specialization: input.specialization || "",
    skills: input.skills
      ? input.skills.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
    workExperienceYears: input.workExperienceYears || 0,
    preferredJobRole: input.preferredJobRole || "",
    preferredJobLocation: input.preferredJobLocation || "",
    expectedSalary: input.expectedSalary,
    preferredEmploymentType: input.preferredEmploymentType || "",
    willingToRelocate: Boolean(input.willingToRelocate),
    selectedEvent: input.selectedEvent || undefined,
    submissionKey: input.submissionKey,
    consentAccepted: true,
  };

  let candidate;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      candidate = await Candidate.create({ ...data, registrationId: generateRegistrationId("BRS") });
      break;
    } catch (error) {
      const code = (error as { code?: number }).code;
      if (code !== 11000 || attempt === 3) throw error;
    }
  }
  if (!candidate) throw new Error("Registration failed");

  try {
    await createNotification({
      title: "New candidate registration",
      message: `${candidate.fullName} (${candidate.registrationId}) registered`,
      href: "/admin/candidates",
      type: "candidate",
    });
  } catch (error) {
    console.error("Candidate registration saved, but notification failed:", error);
  }

  try {
    await emailCandidateRegistration({
      fullName: candidate.fullName,
      email: candidate.email,
      registrationId: candidate.registrationId,
    });
  } catch (error) {
    console.error("Candidate registration saved, but email notification failed:", error);
  }

  return candidate;
}

export async function findCandidateByCredentials(registrationId: string, mobile: string) {
  await connectDB();
  const candidate = await Candidate.findOne({
    registrationId: String(registrationId).trim().toUpperCase(),
    mobile: String(mobile).trim(),
    isDeleted: { $ne: true },
    status: "active",
  });
  return candidate;
}
