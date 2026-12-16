import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, softDeleteFields, type AnyModel } from "./shared";

const CompanySchema = new Schema(
  {
    name: { type: LocalizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    logoUrl: { type: String, default: "" },
    coverImageUrl: { type: String, default: "" },
    industry: { type: String, default: "" },
    companySize: { type: String, default: "" },
    website: { type: String, default: "" },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    address: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    hrContact: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      designation: { type: String, default: "" },
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
    opportunitiesCount: { type: Number, default: 0 },
    ...softDeleteFields,
  },
  { timestamps: true }
);

CompanySchema.index({ isFeatured: 1, displayOrder: 1 });

export type CompanyDocument = InferSchemaType<typeof CompanySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Company: AnyModel = mongoose.models.Company || mongoose.model("Company", CompanySchema);


