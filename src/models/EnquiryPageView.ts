import mongoose, { Schema } from "mongoose";
import type { AnyModel } from "./shared";

const EnquiryPageViewSchema = new Schema(
  {
    requestId: { type: String, required: true, unique: true },
    visitorId: { type: String, required: true },
    source: {
      type: String,
      enum: ["whatsapp", "facebook", "google", "direct", "other"],
      required: true,
    },
    utmSource: { type: String, default: "" },
    utmMedium: { type: String, default: "" },
    utmCampaign: { type: String, default: "" },
    referrerHost: { type: String, default: "" },
    landingPath: { type: String, default: "/enquiry" },
  },
  { timestamps: true }
);

EnquiryPageViewSchema.index({ createdAt: -1 });
EnquiryPageViewSchema.index({ createdAt: -1, source: 1 });
EnquiryPageViewSchema.index({ createdAt: -1, visitorId: 1 });

const EnquiryPageViewRateLimitSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false }
);

EnquiryPageViewRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

function modelOr(name: string, schema: Schema): AnyModel {
  return (mongoose.models[name] as AnyModel) || mongoose.model(name, schema);
}

export const EnquiryPageView = modelOr("EnquiryPageView", EnquiryPageViewSchema);
export const EnquiryPageViewRateLimit = modelOr(
  "EnquiryPageViewRateLimit",
  EnquiryPageViewRateLimitSchema
);
