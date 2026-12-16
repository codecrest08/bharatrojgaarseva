import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, softDeleteFields, type AnyModel } from "./shared";

const EmployerDeskSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    deskNumber: { type: String, required: true },
    name: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    companies: [{ type: Schema.Types.ObjectId, ref: "Company" }],
    jobs: [{ type: Schema.Types.ObjectId, ref: "Job" }],
    locationNote: { type: String, default: "" },
    interviewSchedule: { type: String, default: "" },
    contactPerson: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
    },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    ...softDeleteFields,
  },
  { timestamps: true }
);

EmployerDeskSchema.index({ event: 1, deskNumber: 1 }, { unique: true });

export type EmployerDeskDocument = InferSchemaType<typeof EmployerDeskSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const EmployerDesk: AnyModel = mongoose.models.EmployerDesk || mongoose.model("EmployerDesk", EmployerDeskSchema);


