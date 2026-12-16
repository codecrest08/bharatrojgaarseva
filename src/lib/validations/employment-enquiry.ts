import { z } from "zod";

export const employmentEnquirySchema = z.object({
  submissionKey: z.string().uuid(),
  fullName: z.string().trim().min(2).max(120),
  mobile: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .refine((value) => /^\+?[1-9]\d{7,14}$/.test(value), "Enter a valid phone number."),
  gender: z.enum(["male", "female", "other"]),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date of birth.")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value &&
        date <= new Date();
    }, "Date of birth cannot be in the future."),
  cityState: z.string().trim().min(2).max(160),
  qualification: z.string().trim().min(2).max(160),
  interestedCountry: z.string().trim().min(2).max(100),
  preferredWork: z.string().trim().min(2).max(100),
  workExperience: z.enum(["fresher", "experienced"]),
  hasPassport: z.enum(["yes", "no"]),
  consentAccepted: z.literal("yes", { error: "Please confirm consent to process your enquiry." }),
});

export type EmploymentEnquiryInput = z.infer<typeof employmentEnquirySchema>;
