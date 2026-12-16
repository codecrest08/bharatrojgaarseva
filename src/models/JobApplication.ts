import mongoose, { Schema, type InferSchemaType } from "mongoose";
import type { AnyModel } from "./shared";

const JobApplicationSchema = new Schema(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "Candidate", required: true, index: true },
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    company: { type: Schema.Types.ObjectId, ref: "Company", index: true },
    event: { type: Schema.Types.ObjectId, ref: "Event", index: true },
    status: {
      type: String,
      enum: [
        "submitted",
        "under_review",
        "shortlisted",
        "interview_scheduled",
        "interviewed",
        "selected",
        "rejected",
        "joined",
        "withdrawn",
      ],
      default: "submitted",
      index: true,
    },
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


