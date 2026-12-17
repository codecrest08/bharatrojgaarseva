import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, softDeleteFields, type AnyModel } from "./shared";

const CONTACT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const JobSchema = new Schema(
  {
    title: { type: LocalizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    company: { type: Schema.Types.ObjectId, ref: "Company", index: true },
    event: { type: Schema.Types.ObjectId, ref: "Event", index: true },
    desk: { type: Schema.Types.ObjectId, ref: "EmployerDesk", index: true },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    responsibilities: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    imageUrl: { type: String, trim: true, default: "" },
    imageAsset: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    interviewLocation: { type: String, trim: true, default: "" },
    interviewAt: { type: Date },
    salary: { type: String, trim: true, default: "" },
    vacancies: { type: Number, default: 1 },
    workLocation: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    country: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    trade: { type: String, trim: true, default: "" },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    salaryType: { type: String, enum: ["ctc", "gross", "in_hand"], default: "ctc" },
    salaryFrequency: { type: String, enum: ["monthly", "weekly", "yearly", "daily", "hourly"], default: "monthly" },
    qualifications: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    experienceMin: { type: Number, default: 0 },
    experienceMax: { type: Number },
    experienceLevel: { type: String, enum: ["", "fresher", "experienced"], default: "" },
    ageMin: { type: Number },
    ageMax: { type: Number },
    genderPreference: { type: String, enum: ["male", "female", "any"], default: "any" },
    eligibilityNotes: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    employmentType: {
      type: String,
      enum: ["full_time", "part_time", "contract", "internship", "apprenticeship", "gig"],
      default: "full_time",
    },
    shiftInfo: { type: String, default: "" },
    workingHours: { type: String, default: "" },
    weeklyHolidays: { type: String, default: "" },
    facilities: {
      accommodation: { type: String, default: "" },
      transportation: { type: String, default: "" },
      food: { type: String, default: "" },
      insurance: { type: String, default: "" },
      overtime: { type: String, default: "" },
      bonuses: { type: String, default: "" },
    },
    documentsRequired: { type: [String], default: [] },
    additionalInstructions: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    contactPhone: { type: String, trim: true, default: "" },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      validate: {
        validator: (value: string) => !value || CONTACT_EMAIL.test(value),
        message: "Enter a valid contact email.",
      },
    },
    hiringStatus: {
      type: String,
      enum: ["open", "closed", "on_hold"],
      default: "open",
      index: true,
    },
    applicationDeadline: { type: Date },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published", "closed", "archived"], default: "draft", index: true },
    deskNumber: { type: String, default: "" },
    ...softDeleteFields,
  },
  { timestamps: true }
);

JobSchema.index({ status: 1, isFeatured: 1 });
JobSchema.index({ status: 1, hiringStatus: 1, createdAt: -1 });
JobSchema.index({ country: 1, state: 1, city: 1, trade: 1 });
JobSchema.index({ "title.en": "text", "title.hi": "text" });

export type JobDocument = InferSchemaType<typeof JobSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Job: AnyModel = mongoose.models.Job || mongoose.model("Job", JobSchema);


