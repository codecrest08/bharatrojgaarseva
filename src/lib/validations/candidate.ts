import { z } from "zod";

export const candidateRegistrationSchema = z.object({
  submissionKey: z.string().uuid().optional(),
  fullName: z.string().min(2).max(120),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  whatsapp: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  dateOfBirth: z.string().optional(),
  state: z.string().min(2),
  district: z.string().optional(),
  city: z.string().min(2),
  currentLocation: z.string().optional(),
  highestQualification: z.string().min(1),
  specialization: z.string().optional(),
  skills: z.string().optional(),
  workExperienceYears: z.coerce.number().min(0).max(50).default(0),
  preferredJobRole: z.string().optional(),
  preferredJobLocation: z.string().optional(),
  expectedSalary: z.coerce.number().optional(),
  preferredEmploymentType: z.string().optional(),
  willingToRelocate: z.coerce.boolean().optional(),
  selectedEvent: z
    .string()
    .regex(/^[a-f0-9]{24}$/i)
    .optional()
    .or(z.literal("")),
  consentAccepted: z.literal(true, { error: "Consent is required" }),
});

export type CandidateRegistrationInput = z.infer<typeof candidateRegistrationSchema>;

export const employerRegistrationSchema = z.object({
  companyName: z.string().min(2),
  industry: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  contactPerson: z.string().min(2),
  designation: z.string().optional(),
  email: z.string().email(),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  officeAddress: z.string().optional(),
  hiringRequirements: z.string().min(5),
  requiredQualifications: z.string().optional(),
  vacancies: z.coerce.number().min(1).default(1),
  workLocation: z.string().optional(),
  salaryRange: z.string().optional(),
  additionalRequirements: z.string().optional(),
});

export const contactEnquirySchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(5),
  type: z.enum(["general", "candidate", "employer"]).default("general"),
});
