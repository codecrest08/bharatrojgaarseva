export type Locale = "en" | "hi";

export type LocalizedString = {
  en: string;
  hi: string;
};

export type AdminRole =
  | "super_admin"
  | "content_manager"
  | "event_manager"
  | "recruitment_manager"
  | "support_executive"
  | "employer";

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "publish"
  | "export"
  | "manage_settings";

export type StorageProvider = "cloudinary" | "firebase";

export type PublishStatus = "draft" | "published" | "archived";

export type EventType = "physical" | "online" | "hybrid";

export type EventStatus =
  | "draft"
  | "published"
  | "upcoming"
  | "ongoing"
  | "completed"
  | "cancelled";

export type ApplicationStatus =
  | "pending"
  | "submitted"
  | "under_review"
  | "shortlisted"
  | "interview_scheduled"
  | "interviewed"
  | "approved"
  | "selected"
  | "rejected"
  | "joined"
  | "withdrawn";

export type EmploymentType =
  | "full_time"
  | "part_time"
  | "contract"
  | "internship"
  | "apprenticeship"
  | "gig";

export type SalaryType = "ctc" | "gross" | "in_hand";

export type EnquiryStatus = "new" | "in_progress" | "resolved";

export type StatsMode = "manual" | "calculated";
