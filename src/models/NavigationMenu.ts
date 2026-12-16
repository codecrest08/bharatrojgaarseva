import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, type AnyModel } from "./shared";

const NavItemSchema = new Schema(
  {
    label: { type: LocalizedStringSchema, required: true },
    href: { type: String, required: true },
    isExternal: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    children: {
      type: [
        {
          label: LocalizedStringSchema,
          href: String,
          isExternal: { type: Boolean, default: false },
          isVisible: { type: Boolean, default: true },
          displayOrder: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
  },
  { _id: true }
);

const NavigationMenuSchema = new Schema(
  {
    location: { type: String, enum: ["header", "footer"], required: true },
    items: { type: [NavItemSchema], default: [] },
  },
  { timestamps: true }
);

NavigationMenuSchema.index({ location: 1 }, { unique: true });

export type NavigationMenuDocument = InferSchemaType<typeof NavigationMenuSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const NavigationMenu: AnyModel = mongoose.models.NavigationMenu || mongoose.model("NavigationMenu", NavigationMenuSchema);


