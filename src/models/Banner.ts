import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, softDeleteFields, type AnyModel } from "./shared";

const BannerSchema = new Schema(
  {
    title: { type: LocalizedStringSchema, required: true },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    desktopImageUrl: { type: String, default: "" },
    mobileImageUrl: { type: String, default: "" },
    backgroundColor: { type: String, default: "#FFFBF2" },
    textAlignment: { type: String, enum: ["left", "center", "right"], default: "left" },
    ctaButtons: {
      type: [
        {
          label: LocalizedStringSchema,
          href: String,
          variant: { type: String, enum: ["primary", "secondary", "whatsapp", "outline"], default: "primary" },
        },
      ],
      default: [],
    },
    badge: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date },
    expiresAt: { type: Date },
    ...softDeleteFields,
  },
  { timestamps: true }
);

BannerSchema.index({ isActive: 1, displayOrder: 1 });

export type BannerDocument = InferSchemaType<typeof BannerSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Banner: AnyModel = mongoose.models.Banner || mongoose.model("Banner", BannerSchema);


