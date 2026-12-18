import { z } from "zod";

export const employmentEnquirySchema = z.object({
  submissionKey: z.string().uuid(),
  trade: z.string().trim().default(""),
  fullName: z.string().trim().default(""),
  mobile: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s()-]/g, ""))
    .default(""),
  gender: z.string().trim().default(""),
  dateOfBirth: z.string().trim().default(""),
  cityState: z.string().trim().default(""),
  qualification: z.string().trim().default(""),
  interestedCountry: z.string().trim().default(""),
  preferredWork: z.string().trim().default(""),
  workExperience: z.string().trim().default(""),
  hasPassport: z.string().trim().default(""),
});

export type EmploymentEnquiryInput = z.infer<typeof employmentEnquirySchema>;
