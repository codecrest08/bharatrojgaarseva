import mongoose, { Schema, type InferSchemaType } from "mongoose";
import type { AnyModel } from "./shared";

const JobApplicationSchema = new Schema(
  {
    applicationId: { type: String, unique: true, sparse: true, index: true },
    candidate: { type: Schema.Types.ObjectId, ref: "Candidate", required: true, index: true },
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    company: { type: Schema.Types.ObjectId, ref: "Company", index: true },
    event: { type: Schema.Types.ObjectId, ref: "Event", index: true },
    status: {
      type: String,
      enum: [
        "pending",
        "submitted",
        "under_review",
        "shortlisted",
        "interview_scheduled",
        "interviewed",
        "approved",
        "selected",
        "rejected",
        "joined",
        "withdrawn",
      ],
      default: "pending",
      index: true,
    },
    approvedAt: { type: Date },
    approvedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    rejectedAt: { type: Date },
    rejectedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    rejectionReason: { type: String, default: "" },
    interviewFeedback: { type: String, default: "" },
    interviewAt: { type: Date },
    notes: { type: String, default: "" },
    timeline: {
      type: [
        {
          status: String,
          note: String,
          at: { type: Date, default: Date.now },
          by: { type: Schema.Types.ObjectId, ref: "AdminUser" },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

JobApplicationSchema.index({ candidate: 1, job: 1 }, { unique: true });

export type JobApplicationDocument = InferSchemaType<typeof JobApplicationSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const JobApplication: AnyModel = mongoose.models.JobApplication || mongoose.model("JobApplication", JobApplicationSchema);


