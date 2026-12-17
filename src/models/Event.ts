import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, softDeleteFields, type AnyModel } from "./shared";

const EventSchema = new Schema(
  {
    title: { type: LocalizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    bannerUrl: { type: String, default: "" },
    bannerAsset: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    cityImageUrl: { type: String, default: "" },
    eventType: { type: String, enum: ["physical", "online", "hybrid"], default: "physical" },
    status: {
      type: String,
      enum: ["draft", "published", "upcoming", "ongoing", "completed", "cancelled"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date },
    registrationClosesAt: { type: Date },
    venue: {
      name: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
      address: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      googleMapsUrl: { type: String, default: "" },
    },
    contactPersons: {
      type: [{ name: String, phone: String, role: String }],
      default: [],
    },
    registrationOpen: { type: Boolean, default: true },
    capacity: { type: Number },
    isFeatured: { type: Boolean, default: false, index: true },
    companyCount: { type: Number, default: 0 },
    jobCount: { type: Number, default: 0 },
    instructions: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    requiredDocuments: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    announcements: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    companies: [{ type: Schema.Types.ObjectId, ref: "Company" }],
    ...softDeleteFields,
  },
  { timestamps: true }
);

EventSchema.index({ startsAt: 1, status: 1 });
EventSchema.index({ status: 1, publishedAt: -1, createdAt: -1 });

export type EventDocument = InferSchemaType<typeof EventSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Event: AnyModel = mongoose.models.Event || mongoose.model("Event", EventSchema);


