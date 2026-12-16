import { Schema, type Model } from "mongoose";

// Loosely typed on purpose: inferring every schema together made tsc extremely slow,
// and strict lean() result types clashed with presentation components.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyModel = Model<any>;

export const LocalizedStringSchema = new Schema(
  {
    en: { type: String, default: "" },
    hi: { type: String, default: "" },
  },
  { _id: false }
);

export const softDeleteFields = {
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
};

