import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { softDeleteFields, type AnyModel } from "./shared";

const CandidateSchema = new Schema(
  {
    registrationId: { type: String, required: true, unique: true, index: true },
    submissionKey: { type: String, unique: true, sparse: true, select: false },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, index: true },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "", lowercase: true },
    dateOfBirth: { type: Date },
    state: { type: String, default: "" },
    district: { type: String, default: "" },
    city: { type: String, default: "" },
    currentLocation: { type: String, default: "" },
    highestQualification: { type: String, default: "" },
    specialization: { type: String, default: "" },
    skills: { type: [String], default: [] },
    workExperienceYears: { type: Number, default: 0 },
    preferredJobRole: { type: String, default: "" },
    preferredJobLocation: { type: String, default: "" },
    expectedSalary: { type: Number },
    preferredEmploymentType: { type: String, default: "" },
    willingToRelocate: { type: Boolean, default: false },
    selectedEvent: { type: Schema.Types.ObjectId, ref: "Event" },
    resumeAsset: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    consentAccepted: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["active", "archived", "deleted_request"],
      default: "active",
    },
    internalNotes: { type: String, default: "" },
    ...softDeleteFields,
  },
  { timestamps: true }
);

CandidateSchema.index({ fullName: "text", mobile: "text", email: "text", registrationId: "text" });

export type CandidateDocument = InferSchemaType<typeof CandidateSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Candidate: AnyModel = mongoose.models.Candidate || mongoose.model("Candidate", CandidateSchema);


