import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { LocalizedStringSchema, type AnyModel } from "./shared";

const SiteSettingsSchema = new Schema(
  {
    organizationName: { type: LocalizedStringSchema, default: () => ({ en: "Bharat Rojgar Seva", hi: "भारत रोजगार सेवा" }) },
    logoUrl: { type: String, default: "" },
    faviconUrl: { type: String, default: "" },
    websiteUrl: { type: String, default: "" },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    defaultLanguage: { type: String, enum: ["en", "hi"], default: "hi" },
    timezone: { type: String, default: "Asia/Kolkata" },
    contact: {
      phones: { type: [String], default: [] },
      whatsappNumber: { type: String, default: "" },
      email: { type: String, default: "" },
      address: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
      googleMapsUrl: { type: String, default: "" },
      contactPersons: {
        type: [
          {
            name: String,
            phone: String,
            role: String,
          },
        ],
        default: [],
      },
    },
    social: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      youtube: { type: String, default: "" },
      x: { type: String, default: "" },
    },
    appearance: {
      primaryColor: { type: String, default: "#EA580C" },
      accentColor: { type: String, default: "#15803D" },
      backgroundColor: { type: String, default: "#FFFFFF" },
      showFloatingWhatsApp: { type: Boolean, default: true },
      showAnnouncementBar: { type: Boolean, default: true },
    },
    registration: {
      candidateEnabled: { type: Boolean, default: true },
      employerEnabled: { type: Boolean, default: true },
      confirmationMessage: {
        type: LocalizedStringSchema,
        default: () => ({
          en: "Thank you for registering with Bharat Rojgar Seva.",
          hi: "भारत रोजगार सेवा में पंजीकरण के लिए धन्यवाद।",
        }),
      },
    },
    whatsappTemplates: {
      candidateRegistration: {
        type: String,
        default: "Namaste! I want to register as a candidate with Bharat Rojgar Seva.",
      },
      employerRegistration: {
        type: String,
        default: "Namaste! I want to register as an employer with Bharat Rojgar Seva.",
      },
      eventRegistration: {
        type: String,
        default: "Namaste! I want to register for {eventName}.",
      },
      jobApplication: {
        type: String,
        default: "Namaste! I want to apply for {jobTitle} at {companyName}.",
      },
      generalEnquiry: {
        type: String,
        default: "Namaste! I have an enquiry about Bharat Rojgar Seva.",
      },
      contactSupport: {
        type: String,
        default: "Namaste! I need support from Bharat Rojgar Seva.",
      },
    },
    seo: {
      title: { type: LocalizedStringSchema, default: () => ({ en: "Bharat Rojgar Seva", hi: "भारत रोजगार सेवा" }) },
      description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
      ogImage: { type: String, default: "" },
      allowIndexing: { type: Boolean, default: true },
    },
    email: {
      senderName: { type: String, default: "Bharat Rojgar Seva" },
      senderEmail: { type: String, default: "" },
      adminRecipients: { type: [String], default: [] },
      toggles: {
        candidateRegistration: { type: Boolean, default: true },
        employerRegistration: { type: Boolean, default: true },
        jobApplication: { type: Boolean, default: true },
        eventRegistration: { type: Boolean, default: true },
        interviewScheduling: { type: Boolean, default: true },
        applicationStatus: { type: Boolean, default: true },
        employerDecision: { type: Boolean, default: true },
        contactNotification: { type: Boolean, default: true },
      },
    },
    stats: {
      mode: { type: String, enum: ["manual", "calculated"], default: "manual" },
      lastUpdatedAt: { type: Date },
      values: {
        conversations: { type: Number, default: 0 },
        candidates: { type: Number, default: 0 },
        jobs: { type: Number, default: 0 },
        connections: { type: Number, default: 0 },
        companies: { type: Number, default: 0 },
        events: { type: Number, default: 0 },
        cities: { type: Number, default: 0 },
        placements: { type: Number, default: 0 },
      },
    },
  },
  { timestamps: true }
);

export type SiteSettingsDocument = InferSchemaType<typeof SiteSettingsSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const SiteSettings: AnyModel = mongoose.models.SiteSettings || mongoose.model("SiteSettings", SiteSettingsSchema);



