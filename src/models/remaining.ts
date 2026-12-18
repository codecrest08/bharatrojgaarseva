import mongoose, { Schema } from "mongoose";
import { LocalizedStringSchema, softDeleteFields, type AnyModel } from "./shared";

const EmployerRequestSchema = new Schema(
  {
    companyName: { type: String, required: true },
    industry: { type: String, default: "" },
    website: { type: String, default: "" },
    contactPerson: { type: String, required: true },
    designation: { type: String, default: "" },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    officeAddress: { type: String, default: "" },
    hiringRequirements: { type: String, default: "" },
    requiredQualifications: { type: String, default: "" },
    vacancies: { type: Number, default: 1 },
    workLocation: { type: String, default: "" },
    salaryRange: { type: String, default: "" },
    additionalRequirements: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "converted"],
      default: "pending",
      index: true,
    },
    internalNotes: { type: String, default: "" },
    convertedCompany: { type: Schema.Types.ObjectId, ref: "Company" },
  },
  { timestamps: true }
);

const EventRegistrationSchema = new Schema(
  {
    registrationId: { type: String, required: true, unique: true },
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    candidate: { type: Schema.Types.ObjectId, ref: "Candidate", required: true, index: true },
    status: {
      type: String,
      enum: ["registered", "confirmed", "checked_in", "attended", "cancelled"],
      default: "registered",
    },
    assignedDesk: { type: Schema.Types.ObjectId, ref: "EmployerDesk" },
    checkedInAt: { type: Date },
  },
  { timestamps: true }
);
EventRegistrationSchema.index({ event: 1, candidate: 1 }, { unique: true });

const TrainingProgramSchema = new Schema(
  {
    title: { type: LocalizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    imageUrl: { type: String, default: "" },
    partnerName: { type: String, default: "" },
    eligibility: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    duration: { type: String, default: "" },
    fees: { type: String, default: "" },
    registrationUrl: { type: String, default: "" },
    status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
    displayOrder: { type: Number, default: 0 },
    ...softDeleteFields,
  },
  { timestamps: true }
);

const TrainingRegistrationSchema = new Schema(
  {
    program: { type: Schema.Types.ObjectId, ref: "TrainingProgram", required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    message: { type: String, default: "" },
    status: { type: String, enum: ["new", "contacted", "enrolled", "closed"], default: "new" },
  },
  { timestamps: true }
);

const PartnerSchema = new Schema(
  {
    name: { type: String, required: true },
    logoUrl: { type: String, default: "" },
    category: { type: String, default: "" },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    website: { type: String, default: "" },
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published", "archived"], default: "published" },
    ...softDeleteFields,
  },
  { timestamps: true }
);

const TeamMemberSchema = new Schema(
  {
    name: { type: String, required: true },
    designation: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    bio: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    photoUrl: { type: String, default: "" },
    linkedinUrl: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    isSample: { type: Boolean, default: false },
    ...softDeleteFields,
  },
  { timestamps: true }
);

const GalleryAlbumSchema = new Schema(
  {
    title: { type: LocalizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    coverImageUrl: { type: String, default: "" },
    category: { type: String, default: "" },
    event: { type: Schema.Types.ObjectId, ref: "Event" },
    status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const GalleryMediaSchema = new Schema(
  {
    album: { type: Schema.Types.ObjectId, ref: "GalleryAlbum", index: true },
    mediaAsset: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    type: { type: String, enum: ["image", "video"], default: "image" },
    url: { type: String, required: true },
    caption: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    altText: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true }
);

const MediaArticleSchema = new Schema(
  {
    title: { type: LocalizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    content: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    featuredImageUrl: { type: String, default: "" },
    externalUrl: { type: String, default: "" },
    type: {
      type: String,
      enum: ["news", "press_release", "newspaper", "announcement", "success_story"],
      default: "news",
    },
    seo: {
      title: String,
      description: String,
    },
    status: { type: String, enum: ["draft", "published", "scheduled"], default: "draft" },
    publishedAt: { type: Date },
    scheduledAt: { type: Date },
    ...softDeleteFields,
  },
  { timestamps: true }
);

const TestimonialSchema = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, default: "" },
    photoUrl: { type: String, default: "" },
    content: { type: LocalizedStringSchema, required: true },
    placementInfo: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    type: { type: String, enum: ["candidate", "employer", "participant"], default: "candidate" },
    consentRecorded: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const FAQSchema = new Schema(
  {
    question: { type: LocalizedStringSchema, required: true },
    answer: { type: LocalizedStringSchema, required: true },
    category: { type: String, default: "general" },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ContactEnquirySchema = new Schema(
  {
    applicationId: { type: String, unique: true, sparse: true, index: true },
    name: { type: String, required: true },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    subject: { type: String, default: "" },
    message: { type: String, required: true },
    type: { type: String, enum: ["general", "candidate", "employer"], default: "general" },
    enquiryKind: { type: String, enum: ["general", "employment"], default: "general", index: true },
    gender: { type: String, enum: ["male", "female", "other"] },
    dateOfBirth: { type: Date },
    age: { type: Number, min: 0, max: 120 },
    cityState: { type: String, default: "" },
    qualification: { type: String, default: "" },
    interestedCountry: { type: String, default: "" },
    trade: { type: String, default: "" },
    preferredWork: { type: String, default: "" },
    workExperience: { type: String, enum: ["fresher", "experienced"] },
    hasPassport: { type: Boolean, default: false },
    aadhaarAsset: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    passportAsset: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    submissionKey: { type: String, unique: true, sparse: true, select: false },
    status: {
      type: String,
      enum: ["new", "pending", "contacted", "in_progress", "approved", "rejected", "resolved"],
      default: "new",
      index: true,
    },
    approvedAt: { type: Date },
    approvedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    rejectedAt: { type: Date },
    rejectedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    rejectionReason: { type: String, default: "" },
    statusHistory: {
      type: [
        {
          status: String,
          note: String,
          at: { type: Date, default: Date.now },
          by: { type: Schema.Types.ObjectId, ref: "AdminUser" },
        },
      ],
      default: [],
    },
    isRead: { type: Boolean, default: false },
    internalNotes: { type: String, default: "" },
  },
  { timestamps: true, minimize: false }
);

const ContentPageSchema = new Schema(
  {
    title: { type: LocalizedStringSchema, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    seo: {
      title: String,
      description: String,
    },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    pageType: {
      type: String,
      enum: ["about", "vision", "privacy", "terms", "disclaimer", "custom"],
      default: "custom",
    },
  },
  { timestamps: true }
);

const HomepageSectionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    title: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    subtitle: { type: LocalizedStringSchema, default: () => ({ en: "", hi: "" }) },
    content: { type: Schema.Types.Mixed, default: {} },
    backgroundColor: { type: String, default: "" },
    isEnabled: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published"], default: "published" },
  },
  { timestamps: true }
);

const MediaAssetSchema = new Schema(
  {
    fileName: { type: String, required: true },
    originalFileName: { type: String, required: true },
    provider: { type: String, enum: ["cloudinary", "firebase"], required: true },
    providerAssetId: { type: String, required: true },
    url: { type: String, default: "" },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    width: { type: Number },
    height: { type: Number },
    folder: { type: String, default: "general" },
    altText: { type: String, default: "" },
    visibility: { type: String, enum: ["public", "private"], default: "public" },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    referenceCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);
MediaAssetSchema.index({ folder: 1, createdAt: -1 });
MediaAssetSchema.index({ originalFileName: "text", altText: "text" });

const StorageSettingsSchema = new Schema(
  {
    activeProvider: { type: String, enum: ["cloudinary", "firebase"], default: "cloudinary" },
    cloudinaryFolder: { type: String, default: "bharat-rojgar-seva" },
    firebaseFolder: { type: String, default: "bharat-rojgar-seva" },
  },
  { timestamps: true }
);

const EmailTemplateSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    subject: { type: String, required: true },
    htmlBody: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const EmailLogSchema = new Schema(
  {
    recipient: { type: String, required: true },
    subject: { type: String, required: true },
    emailType: { type: String, required: true },
    status: { type: String, enum: ["queued", "sent", "failed"], default: "queued", index: true },
    error: { type: String, default: "" },
    attempts: { type: Number, default: 0 },
    html: { type: String, default: "" },
    payload: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

const NotificationSchema = new Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: "info" },
    href: { type: String, default: "" },
    isRead: { type: Boolean, default: false, index: true },
    recipient: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  },
  { timestamps: true }
);

const ActivityLogSchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    action: { type: String, required: true },
    module: { type: String, default: "" },
    entityId: { type: String, default: "" },
    meta: { type: Schema.Types.Mixed },
    ip: { type: String, default: "" },
  },
  { timestamps: true }
);

const PasswordResetTokenSchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date },
  },
  { timestamps: true }
);

const InterviewSchema = new Schema(
  {
    application: { type: Schema.Types.ObjectId, ref: "JobApplication", required: true },
    scheduledAt: { type: Date, required: true },
    location: { type: String, default: "" },
    desk: { type: Schema.Types.ObjectId, ref: "EmployerDesk" },
    notes: { type: String, default: "" },
    status: { type: String, enum: ["scheduled", "completed", "cancelled", "no_show"], default: "scheduled" },
  },
  { timestamps: true }
);

const PlacementSchema = new Schema(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "Candidate", required: true },
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    company: { type: Schema.Types.ObjectId, ref: "Company" },
    joinedAt: { type: Date },
    salary: { type: Number },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

function modelOr(name: string, schema: Schema): AnyModel {
  return (mongoose.models[name] as AnyModel) || mongoose.model(name, schema);
}

export const EmployerRequest = modelOr("EmployerRequest", EmployerRequestSchema);
export const EventRegistration = modelOr("EventRegistration", EventRegistrationSchema);
export const TrainingProgram = modelOr("TrainingProgram", TrainingProgramSchema);
export const TrainingRegistration = modelOr("TrainingRegistration", TrainingRegistrationSchema);
export const Partner = modelOr("Partner", PartnerSchema);
export const TeamMember = modelOr("TeamMember", TeamMemberSchema);
export const GalleryAlbum = modelOr("GalleryAlbum", GalleryAlbumSchema);
export const GalleryMedia = modelOr("GalleryMedia", GalleryMediaSchema);
export const MediaArticle = modelOr("MediaArticle", MediaArticleSchema);
export const Testimonial = modelOr("Testimonial", TestimonialSchema);
export const FAQ = modelOr("FAQ", FAQSchema);
export const ContactEnquiry = modelOr("ContactEnquiry", ContactEnquirySchema);
export const ContentPage = modelOr("ContentPage", ContentPageSchema);
export const HomepageSection = modelOr("HomepageSection", HomepageSectionSchema);
export const MediaAsset = modelOr("MediaAsset", MediaAssetSchema);
export const StorageSettings = modelOr("StorageSettings", StorageSettingsSchema);
export const EmailTemplate = modelOr("EmailTemplate", EmailTemplateSchema);
export const EmailLog = modelOr("EmailLog", EmailLogSchema);
export const Notification = modelOr("Notification", NotificationSchema);
export const ActivityLog = modelOr("ActivityLog", ActivityLogSchema);
export const PasswordResetToken = modelOr("PasswordResetToken", PasswordResetTokenSchema);
export const Interview = modelOr("Interview", InterviewSchema);
export const Placement = modelOr("Placement", PlacementSchema);




