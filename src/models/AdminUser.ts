import mongoose, { Schema, type InferSchemaType } from "mongoose";
import type { AnyModel } from "./shared";
import type { AdminRole } from "@/types";

const AdminUserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: [
        "super_admin",
        "content_manager",
        "event_manager",
        "recruitment_manager",
        "support_executive",
        "employer",
      ] satisfies AdminRole[],
      default: "super_admin",
    },
    isActive: { type: Boolean, default: true },
    needsPasswordChange: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
    passwordChangedAt: { type: Date },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export type AdminUserDocument = InferSchemaType<typeof AdminUserSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const AdminUser: AnyModel = mongoose.models.AdminUser || mongoose.model("AdminUser", AdminUserSchema);


