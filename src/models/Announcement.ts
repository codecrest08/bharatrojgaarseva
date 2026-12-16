import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, type AnyModel } from "./shared";

const AnnouncementSchema = new Schema(
  {
    text: { type: LocalizedStringSchema, required: true },
    backgroundColor: { type: String, default: "#EA580C" },
    textColor: { type: String, default: "#FFFFFF" },
    phoneNumbers: { type: [String], default: [] },
    linkUrl: { type: String, default: "" },
    isScrolling: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type AnnouncementDocument = InferSchemaType<typeof AnnouncementSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Announcement: AnyModel = mongoose.models.Announcement || mongoose.model("Announcement", AnnouncementSchema);


