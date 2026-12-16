import type { ModuleKey } from "@/lib/permissions/roles";
import type { PermissionAction } from "@/types";

/**
 * Declarative description of every admin CRUD module. This file is pure data
 * (serializable) so it can be shared by server pages, server actions and the
 * client-side data table / form components.
 */

export type FieldType =
  | "text"
  | "email"
  | "textarea"
  | "number"
  | "select"
  | "checkbox"
  | "date"
  | "datetime"
  | "url"
  | "image"
  | "tags"
  | "lines"
  | "ref"
  | "multiref"
  | "richtext"
  | "json"
  | "color";

export type Option = { value: string; label: string };

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: Option[];
  /** resource key used to load options for ref / multiref fields */
  ref?: string;
  /** keys of each object for `lines` fields (edited as `a | b | c` rows) */
  columns?: string[];
  help?: string;
  placeholder?: string;
  full?: boolean;
  min?: number;
  /** only editable when creating */
  createOnly?: boolean;
};

export type FieldGroup = { title: string; description?: string; fields: FieldDef[] };

export type ColumnKind =
  | "text"
  | "bilingual"
  | "badge"
  | "date"
  | "datetime"
  | "bool"
  | "number"
  | "image"
  | "list"
  | "ref";

export type ColumnDef = {
  path: string;
  label: string;
  kind?: ColumnKind;
  /** when kind = ref, key within the populated document to show */
  refLabel?: string;
  hiddenByDefault?: boolean;
};

export type RowActionDef = {
  id: string;
  label: string;
  permission: PermissionAction;
  confirm?: string;
  destructive?: boolean;
};

export type ResourceConfig = {
  key: string;
  label: string;
  singular: string;
  description: string;
  module: ModuleKey;
  model: string;
  groups: FieldGroup[];
  columns: ColumnDef[];
  searchFields: string[];
  filters?: { name: string; label: string; options: Option[] }[];
  defaultSort?: { field: string; dir: 1 | -1 };
  /** path to the human readable title of a document (used in refs/headings) */
  titlePath: string;
  statusField?: string;
  statusValues?: { published?: string; draft?: string; archived?: string };
  softDelete?: boolean;
  slugFrom?: string;
  autoId?: { field: string; prefix: string };
  populate?: { path: string; select: string }[];
  canCreate?: boolean;
  canDelete?: boolean;
  canDuplicate?: boolean;
  rowActions?: RowActionDef[];
  /** public URL pattern for preview, `{slug}` is replaced */
  previewPattern?: string;
  extraLinks?: { label: string; hrefPattern: string }[];
  /** hide records flagged in this boolean field from lists (besides soft delete) */
  baseFilter?: Record<string, unknown>;
};

const en = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({
  name: `${name}.en`,
  label: `${label} (English)`,
  type: "text",
  ...extra,
});
const hi = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({
  name: `${name}.hi`,
  label: `${label} (हिंदी)`,
  type: "text",
  ...extra,
});
const bi = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef[] => [
  en(name, label, extra),
  hi(name, label, { ...extra, required: false }),
];

const PUBLISH: Option[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export const EVENT_STATUSES: Option[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const APPLICATION_STATUSES: Option[] = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview_scheduled", label: "Interview scheduled" },
  { value: "interviewed", label: "Interviewed" },
  { value: "selected", label: "Selected" },
  { value: "rejected", label: "Rejected" },
  { value: "joined", label: "Joined" },
  { value: "withdrawn", label: "Withdrawn" },
];

const EMPLOYMENT_TYPES: Option[] = [
  { value: "full_time", label: "Full time" },
  { value: "part_time", label: "Part time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "apprenticeship", label: "Apprenticeship" },
  { value: "gig", label: "Gig" },
];

const JOB_STATUSES: Option[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "closed", label: "Closed" },
  { value: "archived", label: "Archived" },
];

const TRADE_TYPES: Option[] = [
  { value: "__none__", label: "— Not specified —" },
  { value: "Electrician", label: "Electrician" },
  { value: "Welder", label: "Welder" },
  { value: "Fitter", label: "Fitter" },
  { value: "Plumber", label: "Plumber" },
  { value: "CNC Operator", label: "CNC Operator" },
  { value: "Helper", label: "Helper" },
  { value: "Technician", label: "Technician" },
  { value: "Driver", label: "Driver" },
  { value: "Other", label: "Other" },
];

const QUALIFICATION_HINT =
  "Comma separated, e.g. 10th, 12th, ITI, Diploma";

export const resources: Record<string, ResourceConfig> = {
  events: {
    key: "events",
    label: "Events",
    singular: "Event",
    description: "Rojgar Mahotsav and other employment events (physical, online or hybrid).",
    module: "events",
    model: "Event",
    titlePath: "title",
    slugFrom: "title.en",
    softDelete: true,
    canDuplicate: true,
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "cancelled" },
    previewPattern: "/events/{slug}",
    defaultSort: { field: "startsAt", dir: -1 },
    searchFields: ["title.en", "title.hi", "slug", "venue.city", "venue.state"],
    filters: [
      { name: "status", label: "Status", options: EVENT_STATUSES },
      {
        name: "eventType",
        label: "Type",
        options: [
          { value: "physical", label: "Physical" },
          { value: "online", label: "Online" },
          { value: "hybrid", label: "Hybrid" },
        ],
      },
    ],
    columns: [
      { path: "title", label: "Title", kind: "bilingual" },
      { path: "startsAt", label: "Starts", kind: "datetime" },
      { path: "venue.city", label: "City" },
      { path: "eventType", label: "Type", kind: "badge" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "isFeatured", label: "Featured", kind: "bool" },
      { path: "registrationOpen", label: "Reg. open", kind: "bool" },
      { path: "capacity", label: "Capacity", kind: "number", hiddenByDefault: true },
    ],
    rowActions: [
      { id: "feature", label: "Set as featured", permission: "publish" },
      { id: "complete", label: "Mark completed", permission: "edit", confirm: "Mark this event as completed?" },
    ],
    extraLinks: [
      { label: "Desks", hrefPattern: "/admin/desks?event={id}" },
      { label: "Registrations", hrefPattern: "/admin/registrations?event={id}" },
    ],
    groups: [
      {
        title: "Basics",
        fields: [
          ...bi("title", "Title", { required: true }),
          { name: "slug", label: "Slug", type: "text", help: "Leave blank to generate from the English title." },
          { name: "status", label: "Status", type: "select", options: EVENT_STATUSES, required: true },
          {
            name: "eventType",
            label: "Event type",
            type: "select",
            options: [
              { value: "physical", label: "Physical" },
              { value: "online", label: "Online" },
              { value: "hybrid", label: "Hybrid" },
            ],
          },
          { name: "description.en", label: "Description (English)", type: "textarea", full: true },
          { name: "description.hi", label: "Description (हिंदी)", type: "textarea", full: true },
        ],
      },
      {
        title: "Schedule and registration",
        fields: [
          { name: "startsAt", label: "Starts at", type: "datetime", required: true },
          { name: "endsAt", label: "Ends at", type: "datetime" },
          { name: "registrationClosesAt", label: "Registration closes", type: "datetime" },
          { name: "capacity", label: "Capacity", type: "number", min: 0 },
          { name: "registrationOpen", label: "Registration open", type: "checkbox" },
          { name: "isFeatured", label: "Featured event", type: "checkbox" },
        ],
      },
      {
        title: "Venue",
        description: "The event venue. Job work locations are managed on each job.",
        fields: [
          ...bi("venue.name", "Venue name"),
          { name: "venue.address.en", label: "Address (English)", type: "textarea", full: true },
          { name: "venue.address.hi", label: "Address (हिंदी)", type: "textarea", full: true },
          { name: "venue.city", label: "City", type: "text" },
          { name: "venue.state", label: "State", type: "text" },
          { name: "venue.googleMapsUrl", label: "Google Maps URL", type: "url" },
        ],
      },
      {
        title: "Contacts and media",
        fields: [
          {
            name: "contactPersons",
            label: "Contact persons",
            type: "lines",
            columns: ["name", "phone", "role"],
            help: "One per line: Name | Phone | Role",
            full: true,
          },
          { name: "bannerUrl", label: "Event banner", type: "image" },
          { name: "cityImageUrl", label: "City image", type: "image" },
        ],
      },
      {
        title: "Candidate information",
        fields: [
          { name: "instructions.en", label: "Candidate instructions (English)", type: "textarea", full: true },
          { name: "instructions.hi", label: "Candidate instructions (हिंदी)", type: "textarea", full: true },
          { name: "requiredDocuments.en", label: "Required documents (English)", type: "textarea", full: true },
          { name: "requiredDocuments.hi", label: "Required documents (हिंदी)", type: "textarea", full: true },
          { name: "announcements.en", label: "Announcements (English)", type: "textarea", full: true },
          { name: "announcements.hi", label: "Announcements (हिंदी)", type: "textarea", full: true },
        ],
      },
    ],
  },

  desks: {
    key: "desks",
    label: "Employer desks",
    singular: "Desk",
    description: "Event-specific employer desks with assigned companies and job openings.",
    module: "desks",
    model: "EmployerDesk",
    titlePath: "deskNumber",
    softDelete: true,
    defaultSort: { field: "deskNumber", dir: 1 },
    searchFields: ["deskNumber", "name.en", "name.hi", "locationNote"],
    populate: [{ path: "event", select: "title" }],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ],
      },
    ],
    columns: [
      { path: "deskNumber", label: "Desk" },
      { path: "name", label: "Name", kind: "bilingual" },
      { path: "event", label: "Event", kind: "ref", refLabel: "title" },
      { path: "companies", label: "Companies", kind: "list" },
      { path: "jobs", label: "Jobs", kind: "list" },
      { path: "status", label: "Status", kind: "badge" },
    ],
    extraLinks: [{ label: "Print directory", hrefPattern: "/api/admin/export/desks?event={event}&format=csv" }],
    groups: [
      {
        title: "Desk",
        fields: [
          { name: "event", label: "Event", type: "ref", ref: "events", required: true },
          { name: "deskNumber", label: "Desk number", type: "text", required: true },
          ...bi("name", "Desk name"),
          { name: "status", label: "Status", type: "select", options: [{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }] },
          { name: "locationNote", label: "Desk location in venue", type: "text" },
          { name: "interviewSchedule", label: "Interview schedule", type: "text" },
          { name: "contactPerson.name", label: "Assigned contact person", type: "text" },
          { name: "contactPerson.phone", label: "Contact phone", type: "text" },
        ],
      },
      {
        title: "Assignments",
        description: "Multiple companies and jobs can be assigned to one desk.",
        fields: [
          { name: "companies", label: "Companies", type: "multiref", ref: "companies", full: true },
          { name: "jobs", label: "Job openings", type: "multiref", ref: "jobs", full: true },
        ],
      },
    ],
  },

  companies: {
    key: "companies",
    label: "Companies",
    singular: "Company",
    description: "Employer organizations shown on the website. Only publish authorized logos.",
    module: "companies",
    model: "Company",
    titlePath: "name",
    slugFrom: "name.en",
    softDelete: true,
    canDuplicate: true,
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "archived" },
    previewPattern: "/companies/{slug}",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["name.en", "name.hi", "slug", "industry", "hrContact.email"],
    filters: [
      { name: "status", label: "Status", options: PUBLISH },
      {
        name: "verificationStatus",
        label: "Verification",
        options: [
          { value: "pending", label: "Pending" },
          { value: "verified", label: "Verified" },
          { value: "rejected", label: "Rejected" },
        ],
      },
    ],
    columns: [
      { path: "logoUrl", label: "Logo", kind: "image" },
      { path: "name", label: "Name", kind: "bilingual" },
      { path: "industry", label: "Industry" },
      { path: "verificationStatus", label: "Verification", kind: "badge" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "isFeatured", label: "Featured", kind: "bool" },
      { path: "displayOrder", label: "Order", kind: "number", hiddenByDefault: true },
    ],
    groups: [
      {
        title: "Profile",
        fields: [
          ...bi("name", "Company name", { required: true }),
          { name: "slug", label: "Slug", type: "text" },
          { name: "industry", label: "Industry", type: "text" },
          { name: "companySize", label: "Company size", type: "text" },
          { name: "website", label: "Website", type: "url" },
          { name: "status", label: "Status", type: "select", options: PUBLISH },
          {
            name: "verificationStatus",
            label: "Verification",
            type: "select",
            options: [
              { value: "pending", label: "Pending" },
              { value: "verified", label: "Verified" },
              { value: "rejected", label: "Rejected" },
            ],
          },
          { name: "isFeatured", label: "Featured company", type: "checkbox" },
          { name: "displayOrder", label: "Display order", type: "number" },
          { name: "description.en", label: "Profile (English)", type: "textarea", full: true },
          { name: "description.hi", label: "Profile (हिंदी)", type: "textarea", full: true },
          { name: "address.en", label: "Address (English)", type: "textarea" },
          { name: "address.hi", label: "Address (हिंदी)", type: "textarea" },
        ],
      },
      {
        title: "Media",
        fields: [
          { name: "logoUrl", label: "Logo", type: "image", help: "Use only logos you are authorized to publish." },
          { name: "coverImageUrl", label: "Cover image", type: "image" },
        ],
      },
      {
        title: "HR contact",
        fields: [
          { name: "hrContact.name", label: "Name", type: "text" },
          { name: "hrContact.designation", label: "Designation", type: "text" },
          { name: "hrContact.email", label: "Email", type: "text" },
          { name: "hrContact.phone", label: "Phone", type: "text" },
        ],
      },
    ],
  },

  jobs: {
    key: "jobs",
    label: "Jobs",
    singular: "Job",
    description: "Structured job opportunities with salary, eligibility, benefits and desk assignment.",
    module: "jobs",
    model: "Job",
    titlePath: "title",
    slugFrom: "title.en",
    softDelete: true,
    canDuplicate: true,
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "archived" },
    previewPattern: "/jobs/{slug}",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: [
      "title.en",
      "title.hi",
      "slug",
      "deskNumber",
      "country",
      "state",
      "city",
      "trade",
      "qualifications",
      "skills",
    ],
    populate: [
      { path: "company", select: "name" },
      { path: "event", select: "title" },
    ],
    filters: [
      { name: "status", label: "Status", options: JOB_STATUSES },
      {
        name: "hiringStatus",
        label: "Hiring",
        options: [
          { value: "open", label: "Open" },
          { value: "on_hold", label: "On hold" },
          { value: "closed", label: "Closed" },
        ],
      },
      { name: "employmentType", label: "Employment", options: EMPLOYMENT_TYPES },
    ],
    columns: [
      { path: "imageUrl", label: "Image", kind: "image", hiddenByDefault: true },
      { path: "title", label: "Job", kind: "bilingual" },
      { path: "company", label: "Company", kind: "ref", refLabel: "name" },
      { path: "country", label: "Country" },
      { path: "state", label: "State" },
      { path: "city", label: "City" },
      { path: "trade", label: "Trade" },
      { path: "event", label: "Event", kind: "ref", refLabel: "title", hiddenByDefault: true },
      { path: "deskNumber", label: "Desk" },
      { path: "vacancies", label: "Vacancies", kind: "number" },
      { path: "hiringStatus", label: "Hiring", kind: "badge" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "isFeatured", label: "Featured", kind: "bool" },
      { path: "applicationDeadline", label: "Deadline", kind: "date", hiddenByDefault: true },
    ],
    extraLinks: [{ label: "Applications", hrefPattern: "/admin/applications?job={id}" }],
    groups: [
      {
        title: "Basics",
        fields: [
          ...bi("title", "Job title", { required: true }),
          { name: "slug", label: "Slug", type: "text" },
          { name: "company", label: "Company / organization", type: "ref", ref: "companies", required: true },
          { name: "status", label: "Vacancy status", type: "select", options: JOB_STATUSES },
          {
            name: "hiringStatus",
            label: "Hiring status",
            type: "select",
            options: [
              { value: "open", label: "Open" },
              { value: "on_hold", label: "On hold" },
              { value: "closed", label: "Closed" },
            ],
          },
          { name: "employmentType", label: "Employment type", type: "select", options: EMPLOYMENT_TYPES },
          { name: "vacancies", label: "Vacancies", type: "number", min: 1 },
          { name: "applicationDeadline", label: "Application deadline", type: "date" },
          { name: "isFeatured", label: "Featured job", type: "checkbox" },
          { name: "imageUrl", label: "Vacancy image / banner", type: "image", full: true },
          { name: "description.en", label: "Job description (English)", type: "richtext", full: true },
          { name: "description.hi", label: "Job description (हिंदी)", type: "richtext", full: true },
          { name: "responsibilities.en", label: "Responsibilities (English)", type: "richtext", full: true },
          { name: "responsibilities.hi", label: "Responsibilities (हिंदी)", type: "richtext", full: true },
        ],
      },
      {
        title: "Location and trade",
        fields: [
          { name: "country", label: "Country", type: "text", placeholder: "e.g. India" },
          { name: "state", label: "State", type: "text" },
          { name: "city", label: "City", type: "text" },
          { name: "trade", label: "Required trade", type: "select", options: TRADE_TYPES },
          { name: "workLocation.en", label: "Additional location details (English)", type: "text" },
          { name: "workLocation.hi", label: "Additional location details (हिंदी)", type: "text" },
          { name: "event", label: "Event", type: "ref", ref: "events" },
          { name: "desk", label: "Employer desk", type: "ref", ref: "desks" },
          { name: "deskNumber", label: "Desk number (display)", type: "text" },
        ],
      },
      {
        title: "Salary",
        fields: [
          { name: "salaryMin", label: "Minimum salary (INR)", type: "number", min: 0 },
          { name: "salaryMax", label: "Maximum salary (INR)", type: "number", min: 0 },
          {
            name: "salaryType",
            label: "Salary type",
            type: "select",
            options: [
              { value: "ctc", label: "CTC" },
              { value: "gross", label: "Gross" },
              { value: "in_hand", label: "In hand" },
            ],
          },
          {
            name: "salaryFrequency",
            label: "Salary frequency",
            type: "select",
            options: [
              { value: "monthly", label: "Monthly" },
              { value: "weekly", label: "Weekly" },
              { value: "yearly", label: "Yearly" },
              { value: "daily", label: "Daily" },
              { value: "hourly", label: "Hourly" },
            ],
          },
        ],
      },
      {
        title: "Eligibility",
        description: "Publish age or other restrictions only where lawful, necessary and approved.",
        fields: [
          {
            name: "experienceLevel",
            label: "Experience category",
            type: "select",
            options: [
              { value: "unspecified", label: "Not specified" },
              { value: "fresher", label: "Fresher" },
              { value: "experienced", label: "Experienced" },
            ],
          },
          { name: "qualifications", label: "Qualifications", type: "tags", help: QUALIFICATION_HINT },
          { name: "skills", label: "Required skills", type: "tags" },
          { name: "experienceMin", label: "Minimum experience (years)", type: "number", min: 0 },
          { name: "experienceMax", label: "Maximum experience (years)", type: "number", min: 0 },
          { name: "ageMin", label: "Minimum age", type: "number", min: 14 },
          { name: "ageMax", label: "Maximum age", type: "number", min: 14 },
          {
            name: "genderPreference",
            label: "Gender preference",
            type: "select",
            options: [
              { value: "any", label: "Any" },
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
            ],
          },
          { name: "eligibilityNotes.en", label: "Eligibility notes (English)", type: "textarea", full: true },
          { name: "eligibilityNotes.hi", label: "Eligibility notes (हिंदी)", type: "textarea", full: true },
        ],
      },
      {
        title: "Work conditions and benefits",
        fields: [
          { name: "shiftInfo", label: "Shift information", type: "text" },
          { name: "workingHours", label: "Working hours", type: "text" },
          { name: "weeklyHolidays", label: "Weekly holidays", type: "text" },
          { name: "facilities.accommodation", label: "Accommodation", type: "text" },
          { name: "facilities.transportation", label: "Transportation", type: "text" },
          { name: "facilities.food", label: "Food and canteen", type: "text" },
          { name: "facilities.insurance", label: "Insurance", type: "text" },
          { name: "facilities.overtime", label: "Overtime", type: "text" },
          { name: "facilities.bonuses", label: "Bonuses and incentives", type: "text" },
          { name: "documentsRequired", label: "Documents required", type: "tags" },
          { name: "additionalInstructions.en", label: "Additional instructions (English)", type: "textarea", full: true },
          { name: "additionalInstructions.hi", label: "Additional instructions (हिंदी)", type: "textarea", full: true },
          { name: "contactPhone", label: "Contact phone", type: "text" },
          { name: "contactEmail", label: "Contact email", type: "email" },
        ],
      },
    ],
  },

  banners: {
    key: "banners",
    label: "Banners",
    singular: "Banner",
    description: "Hero banners for the homepage with scheduling and CTA buttons.",
    module: "banners",
    model: "Banner",
    titlePath: "title",
    softDelete: true,
    canDuplicate: true,
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["title.en", "title.hi"],
    filters: [
      {
        name: "isActive",
        label: "State",
        options: [
          { value: "true", label: "Active" },
          { value: "false", label: "Inactive" },
        ],
      },
    ],
    columns: [
      { path: "desktopImageUrl", label: "Image", kind: "image" },
      { path: "title", label: "Title", kind: "bilingual" },
      { path: "displayOrder", label: "Order", kind: "number" },
      { path: "startsAt", label: "Starts", kind: "date" },
      { path: "expiresAt", label: "Expires", kind: "date" },
      { path: "isActive", label: "Active", kind: "bool" },
    ],
    previewPattern: "/",
    groups: [
      {
        title: "Content",
        fields: [
          ...bi("title", "Headline", { required: true }),
          ...bi("badge", "Badge"),
          { name: "description.en", label: "Description (English)", type: "textarea", full: true },
          { name: "description.hi", label: "Description (हिंदी)", type: "textarea", full: true },
          {
            name: "ctaButtons",
            label: "CTA buttons",
            type: "lines",
            columns: ["label.en", "label.hi", "href", "variant"],
            help: "One per line: Label EN | Label HI | /link | primary/secondary/whatsapp/outline",
            full: true,
          },
        ],
      },
      {
        title: "Appearance and scheduling",
        fields: [
          { name: "desktopImageUrl", label: "Desktop image", type: "image" },
          { name: "mobileImageUrl", label: "Mobile image", type: "image" },
          { name: "backgroundColor", label: "Background color", type: "color" },
          {
            name: "textAlignment",
            label: "Text alignment",
            type: "select",
            options: [
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "right", label: "Right" },
            ],
          },
          { name: "displayOrder", label: "Display order", type: "number" },
          { name: "startsAt", label: "Show from", type: "datetime" },
          { name: "expiresAt", label: "Expires at", type: "datetime" },
          { name: "isActive", label: "Active", type: "checkbox" },
        ],
      },
    ],
  },

  announcements: {
    key: "announcements",
    label: "Announcement bar",
    singular: "Announcement",
    description: "Slim announcement bar above the header with click-to-call numbers.",
    module: "homepage",
    model: "Announcement",
    titlePath: "text",
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["text.en", "text.hi"],
    columns: [
      { path: "text", label: "Text", kind: "bilingual" },
      { path: "phoneNumbers", label: "Phones", kind: "list" },
      { path: "isScrolling", label: "Scrolling", kind: "bool" },
      { path: "isVisible", label: "Visible", kind: "bool" },
      { path: "displayOrder", label: "Order", kind: "number" },
    ],
    groups: [
      {
        title: "Announcement",
        fields: [
          ...bi("text", "Text", { required: true }),
          { name: "phoneNumbers", label: "Contact numbers", type: "tags", help: "Comma separated" },
          { name: "linkUrl", label: "Link", type: "text", help: "Internal path (/events) or https URL" },
          { name: "backgroundColor", label: "Background color", type: "color" },
          { name: "textColor", label: "Text color", type: "color" },
          { name: "isScrolling", label: "Scrolling text", type: "checkbox" },
          { name: "isVisible", label: "Visible", type: "checkbox" },
          { name: "displayOrder", label: "Order", type: "number" },
        ],
      },
    ],
  },

  homepage: {
    key: "homepage",
    label: "Homepage sections",
    singular: "Section",
    description:
      "Enable, disable, reorder and edit homepage sections. Sections use the approved set of reusable components only.",
    module: "homepage",
    model: "HomepageSection",
    titlePath: "title",
    statusField: "status",
    statusValues: { published: "published", draft: "draft" },
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["key", "title.en", "title.hi"],
    previewPattern: "/",
    canDelete: false,
    columns: [
      { path: "displayOrder", label: "Order", kind: "number" },
      { path: "key", label: "Section" },
      { path: "title", label: "Title", kind: "bilingual" },
      { path: "isEnabled", label: "Enabled", kind: "bool" },
      { path: "status", label: "Status", kind: "badge" },
    ],
    rowActions: [
      { id: "move_up", label: "Move up", permission: "edit" },
      { id: "move_down", label: "Move down", permission: "edit" },
      { id: "toggle", label: "Enable / disable", permission: "publish" },
    ],
    groups: [
      {
        title: "Section",
        fields: [
          {
            name: "key",
            label: "Section",
            type: "select",
            required: true,
            createOnly: true,
            options: [
              { value: "featured_event", label: "Featured event" },
              { value: "stats", label: "Platform statistics" },
              { value: "events", label: "Upcoming events" },
              { value: "companies", label: "Participating companies" },
              { value: "why_choose", label: "Why choose us" },
              { value: "how_it_works", label: "How it works" },
              { value: "jobs", label: "Featured jobs and desks" },
              { value: "vision", label: "Vision and mission" },
              { value: "upskilling", label: "Upskilling" },
              { value: "partners", label: "B2B partners" },
              { value: "team", label: "Team" },
              { value: "media", label: "Media and gallery" },
              { value: "testimonials", label: "Testimonials" },
              { value: "faq", label: "FAQ" },
              { value: "cta", label: "Final CTA" },
            ],
          },
          ...bi("title", "Section title"),
          { name: "subtitle.en", label: "Subtitle (English)", type: "textarea", full: true },
          { name: "subtitle.hi", label: "Subtitle (हिंदी)", type: "textarea", full: true },
          { name: "backgroundColor", label: "Background color", type: "color" },
          { name: "displayOrder", label: "Display order", type: "number" },
          { name: "isEnabled", label: "Enabled", type: "checkbox" },
          { name: "status", label: "Status", type: "select", options: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }] },
          {
            name: "content",
            label: "Structured content (JSON)",
            type: "json",
            full: true,
            help: "Section specific options such as item lists, image URLs, or featured IDs.",
          },
        ],
      },
    ],
  },

  faqs: {
    key: "faqs",
    label: "FAQs",
    singular: "FAQ",
    description: "Frequently asked questions in Hindi and English.",
    module: "faqs",
    model: "FAQ",
    titlePath: "question",
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["question.en", "question.hi", "category"],
    filters: [
      {
        name: "isActive",
        label: "State",
        options: [
          { value: "true", label: "Active" },
          { value: "false", label: "Inactive" },
        ],
      },
    ],
    columns: [
      { path: "question", label: "Question", kind: "bilingual" },
      { path: "category", label: "Category", kind: "badge" },
      { path: "displayOrder", label: "Order", kind: "number" },
      { path: "isActive", label: "Active", kind: "bool" },
    ],
    groups: [
      {
        title: "FAQ",
        fields: [
          ...bi("question", "Question", { required: true }),
          { name: "answer.en", label: "Answer (English)", type: "textarea", required: true, full: true },
          { name: "answer.hi", label: "Answer (हिंदी)", type: "textarea", full: true },
          { name: "category", label: "Category", type: "text" },
          { name: "displayOrder", label: "Order", type: "number" },
          { name: "isActive", label: "Active", type: "checkbox" },
        ],
      },
    ],
  },

  partners: {
    key: "partners",
    label: "Partners",
    singular: "Partner",
    description: "B2B partners shown on the homepage and partners page.",
    module: "partners",
    model: "Partner",
    titlePath: "name",
    softDelete: true,
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "archived" },
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["name", "category"],
    filters: [{ name: "status", label: "Status", options: PUBLISH }],
    columns: [
      { path: "logoUrl", label: "Logo", kind: "image" },
      { path: "name", label: "Name" },
      { path: "category", label: "Category", kind: "badge" },
      { path: "isFeatured", label: "Featured", kind: "bool" },
      { path: "displayOrder", label: "Order", kind: "number" },
      { path: "status", label: "Status", kind: "badge" },
    ],
    groups: [
      {
        title: "Partner",
        fields: [
          { name: "name", label: "Partner name", type: "text", required: true },
          { name: "category", label: "Category", type: "text" },
          { name: "website", label: "Website", type: "url" },
          { name: "logoUrl", label: "Logo", type: "image", help: "Only publish logos you are authorized to use." },
          { name: "description.en", label: "Description (English)", type: "textarea", full: true },
          { name: "description.hi", label: "Description (हिंदी)", type: "textarea", full: true },
          { name: "status", label: "Status", type: "select", options: PUBLISH },
          { name: "isFeatured", label: "Featured", type: "checkbox" },
          { name: "displayOrder", label: "Order", type: "number" },
        ],
      },
    ],
  },

  team: {
    key: "team",
    label: "Team",
    singular: "Team member",
    description: "Real leadership and team profiles only. Do not add fictional people.",
    module: "team",
    model: "TeamMember",
    titlePath: "name",
    softDelete: true,
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["name", "designation.en", "designation.hi"],
    columns: [
      { path: "photoUrl", label: "Photo", kind: "image" },
      { path: "name", label: "Name" },
      { path: "designation", label: "Designation", kind: "bilingual" },
      { path: "displayOrder", label: "Order", kind: "number" },
      { path: "isVisible", label: "Visible", kind: "bool" },
    ],
    groups: [
      {
        title: "Profile",
        fields: [
          { name: "name", label: "Name", type: "text", required: true },
          ...bi("designation", "Designation"),
          { name: "bio.en", label: "Biography (English)", type: "textarea", full: true },
          { name: "bio.hi", label: "Biography (हिंदी)", type: "textarea", full: true },
          { name: "photoUrl", label: "Photograph", type: "image" },
          { name: "linkedinUrl", label: "LinkedIn URL", type: "url" },
          { name: "displayOrder", label: "Order", type: "number" },
          { name: "isVisible", label: "Visible", type: "checkbox" },
          { name: "isSample", label: "Sample / placeholder profile", type: "checkbox" },
        ],
      },
    ],
  },

  upskilling: {
    key: "upskilling",
    label: "Training programs",
    singular: "Program",
    description: "Upskilling and career development programs.",
    module: "upskilling",
    model: "TrainingProgram",
    titlePath: "title",
    slugFrom: "title.en",
    softDelete: true,
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "archived" },
    previewPattern: "/upskilling/{slug}",
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["title.en", "title.hi", "slug", "partnerName"],
    filters: [{ name: "status", label: "Status", options: PUBLISH }],
    columns: [
      { path: "title", label: "Program", kind: "bilingual" },
      { path: "partnerName", label: "Partner" },
      { path: "duration", label: "Duration" },
      { path: "fees", label: "Fees" },
      { path: "status", label: "Status", kind: "badge" },
    ],
    extraLinks: [{ label: "Enquiries", hrefPattern: "/admin/training-enquiries" }],
    groups: [
      {
        title: "Program",
        fields: [
          ...bi("title", "Title", { required: true }),
          { name: "slug", label: "Slug", type: "text" },
          { name: "description.en", label: "Description (English)", type: "textarea", full: true },
          { name: "description.hi", label: "Description (हिंदी)", type: "textarea", full: true },
          { name: "eligibility.en", label: "Eligibility (English)", type: "textarea" },
          { name: "eligibility.hi", label: "Eligibility (हिंदी)", type: "textarea" },
          { name: "partnerName", label: "Training partner", type: "text" },
          { name: "duration", label: "Duration", type: "text" },
          { name: "fees", label: "Fees (if applicable)", type: "text" },
          { name: "registrationUrl", label: "Registration link", type: "url" },
          { name: "imageUrl", label: "Course image", type: "image" },
          { name: "status", label: "Status", type: "select", options: PUBLISH },
          { name: "displayOrder", label: "Order", type: "number" },
        ],
      },
    ],
  },

  "training-enquiries": {
    key: "training-enquiries",
    label: "Training enquiries",
    singular: "Enquiry",
    description: "Candidate enquiries for training programs.",
    module: "upskilling",
    model: "TrainingRegistration",
    titlePath: "name",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["name", "phone", "email"],
    populate: [{ path: "program", select: "title" }],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "new", label: "New" },
          { value: "contacted", label: "Contacted" },
          { value: "enrolled", label: "Enrolled" },
          { value: "closed", label: "Closed" },
        ],
      },
    ],
    columns: [
      { path: "name", label: "Name" },
      { path: "phone", label: "Phone" },
      { path: "program", label: "Program", kind: "ref", refLabel: "title" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "createdAt", label: "Received", kind: "datetime" },
    ],
    canCreate: false,
    groups: [
      {
        title: "Enquiry",
        fields: [
          { name: "name", label: "Name", type: "text" },
          { name: "phone", label: "Phone", type: "text" },
          { name: "email", label: "Email", type: "text" },
          { name: "message", label: "Message", type: "textarea", full: true },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "new", label: "New" },
              { value: "contacted", label: "Contacted" },
              { value: "enrolled", label: "Enrolled" },
              { value: "closed", label: "Closed" },
            ],
          },
        ],
      },
    ],
  },

  gallery: {
    key: "gallery",
    label: "Gallery albums",
    singular: "Album",
    description: "Event albums and gallery categories.",
    module: "gallery",
    model: "GalleryAlbum",
    titlePath: "title",
    slugFrom: "title.en",
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "draft" },
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["title.en", "title.hi", "category"],
    populate: [{ path: "event", select: "title" }],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
        ],
      },
    ],
    columns: [
      { path: "coverImageUrl", label: "Cover", kind: "image" },
      { path: "title", label: "Album", kind: "bilingual" },
      { path: "category", label: "Category", kind: "badge" },
      { path: "event", label: "Event", kind: "ref", refLabel: "title" },
      { path: "status", label: "Status", kind: "badge" },
    ],
    extraLinks: [{ label: "Items", hrefPattern: "/admin/gallery-media?album={id}" }],
    groups: [
      {
        title: "Album",
        fields: [
          ...bi("title", "Title", { required: true }),
          { name: "slug", label: "Slug", type: "text" },
          { name: "category", label: "Category", type: "text" },
          { name: "event", label: "Event", type: "ref", ref: "events" },
          { name: "coverImageUrl", label: "Cover image", type: "image" },
          { name: "description.en", label: "Description (English)", type: "textarea", full: true },
          { name: "description.hi", label: "Description (हिंदी)", type: "textarea", full: true },
          { name: "status", label: "Status", type: "select", options: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }] },
          { name: "displayOrder", label: "Order", type: "number" },
        ],
      },
    ],
  },

  "gallery-media": {
    key: "gallery-media",
    label: "Gallery items",
    singular: "Gallery item",
    description: "Photos and videos inside gallery albums.",
    module: "gallery",
    model: "GalleryMedia",
    titlePath: "caption",
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "draft" },
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["caption.en", "caption.hi", "altText"],
    populate: [{ path: "album", select: "title" }],
    filters: [
      {
        name: "type",
        label: "Type",
        options: [
          { value: "image", label: "Image" },
          { value: "video", label: "Video" },
        ],
      },
      {
        name: "status",
        label: "Status",
        options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
        ],
      },
    ],
    columns: [
      { path: "url", label: "Media", kind: "image" },
      { path: "caption", label: "Caption", kind: "bilingual" },
      { path: "album", label: "Album", kind: "ref", refLabel: "title" },
      { path: "type", label: "Type", kind: "badge" },
      { path: "displayOrder", label: "Order", kind: "number" },
      { path: "status", label: "Status", kind: "badge" },
    ],
    groups: [
      {
        title: "Item",
        fields: [
          { name: "album", label: "Album", type: "ref", ref: "gallery" },
          { name: "type", label: "Type", type: "select", options: [{ value: "image", label: "Image" }, { value: "video", label: "Video link" }] },
          { name: "url", label: "Image or video URL", type: "image", required: true },
          ...bi("caption", "Caption"),
          { name: "altText", label: "Alt text", type: "text" },
          { name: "displayOrder", label: "Order", type: "number" },
          { name: "status", label: "Status", type: "select", options: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }] },
        ],
      },
    ],
  },

  media: {
    key: "media",
    label: "News and media",
    singular: "Article",
    description: "News, press releases, newspaper coverage and announcements.",
    module: "media",
    model: "MediaArticle",
    titlePath: "title",
    slugFrom: "title.en",
    softDelete: true,
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "draft" },
    previewPattern: "/media/{slug}",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["title.en", "title.hi", "slug"],
    filters: [
      {
        name: "type",
        label: "Type",
        options: [
          { value: "news", label: "News" },
          { value: "press_release", label: "Press release" },
          { value: "newspaper", label: "Newspaper" },
          { value: "announcement", label: "Announcement" },
          { value: "success_story", label: "Success story" },
        ],
      },
      {
        name: "status",
        label: "Status",
        options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
          { value: "scheduled", label: "Scheduled" },
        ],
      },
    ],
    columns: [
      { path: "featuredImageUrl", label: "Image", kind: "image" },
      { path: "title", label: "Title", kind: "bilingual" },
      { path: "type", label: "Type", kind: "badge" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "publishedAt", label: "Published", kind: "date" },
    ],
    groups: [
      {
        title: "Article",
        fields: [
          ...bi("title", "Title", { required: true }),
          { name: "slug", label: "Slug", type: "text" },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: [
              { value: "news", label: "News" },
              { value: "press_release", label: "Press release" },
              { value: "newspaper", label: "Newspaper coverage" },
              { value: "announcement", label: "Announcement" },
              { value: "success_story", label: "Success story" },
            ],
          },
          { name: "featuredImageUrl", label: "Featured image", type: "image" },
          { name: "externalUrl", label: "External media link", type: "url" },
          { name: "excerpt.en", label: "Excerpt (English)", type: "textarea", full: true },
          { name: "excerpt.hi", label: "Excerpt (हिंदी)", type: "textarea", full: true },
          { name: "content.en", label: "Content (English)", type: "richtext", full: true },
          { name: "content.hi", label: "Content (हिंदी)", type: "richtext", full: true },
        ],
      },
      {
        title: "Publishing and SEO",
        fields: [
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
              { value: "scheduled", label: "Scheduled" },
            ],
          },
          { name: "publishedAt", label: "Published at", type: "datetime" },
          { name: "scheduledAt", label: "Scheduled for", type: "datetime", help: "Used when status is Scheduled." },
          { name: "seo.title", label: "SEO title", type: "text" },
          { name: "seo.description", label: "SEO description", type: "textarea", full: true },
        ],
      },
    ],
  },

  testimonials: {
    key: "testimonials",
    label: "Testimonials",
    singular: "Testimonial",
    description: "Approved testimonials only. Record consent before making a testimonial visible.",
    module: "testimonials",
    model: "Testimonial",
    titlePath: "name",
    defaultSort: { field: "displayOrder", dir: 1 },
    searchFields: ["name", "role", "content.en", "content.hi"],
    filters: [
      {
        name: "type",
        label: "Type",
        options: [
          { value: "candidate", label: "Candidate" },
          { value: "employer", label: "Employer" },
          { value: "participant", label: "Participant" },
        ],
      },
    ],
    columns: [
      { path: "photoUrl", label: "Photo", kind: "image" },
      { path: "name", label: "Name" },
      { path: "type", label: "Type", kind: "badge" },
      { path: "consentRecorded", label: "Consent", kind: "bool" },
      { path: "isVisible", label: "Visible", kind: "bool" },
    ],
    groups: [
      {
        title: "Testimonial",
        fields: [
          { name: "name", label: "Name", type: "text", required: true },
          { name: "role", label: "Role / company", type: "text" },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: [
              { value: "candidate", label: "Candidate" },
              { value: "employer", label: "Employer" },
              { value: "participant", label: "Participant" },
            ],
          },
          { name: "content.en", label: "Testimonial (English)", type: "textarea", required: true, full: true },
          { name: "content.hi", label: "Testimonial (हिंदी)", type: "textarea", full: true },
          { name: "placementInfo", label: "Placement information", type: "text" },
          { name: "photoUrl", label: "Photograph", type: "image" },
          { name: "videoUrl", label: "Video testimonial URL", type: "url" },
          { name: "consentRecorded", label: "Written consent recorded", type: "checkbox" },
          { name: "isVisible", label: "Visible on website", type: "checkbox", help: "Requires consent to be recorded." },
          { name: "displayOrder", label: "Order", type: "number" },
        ],
      },
    ],
  },

  pages: {
    key: "pages",
    label: "Content pages",
    singular: "Page",
    description: "About, vision, legal and other informational pages.",
    module: "pages",
    model: "ContentPage",
    titlePath: "title",
    slugFrom: "title.en",
    statusField: "status",
    statusValues: { published: "published", draft: "draft", archived: "draft" },
    previewPattern: "/{slug}",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["title.en", "title.hi", "slug"],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
        ],
      },
    ],
    columns: [
      { path: "title", label: "Title", kind: "bilingual" },
      { path: "slug", label: "Slug" },
      { path: "pageType", label: "Type", kind: "badge" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "updatedAt", label: "Updated", kind: "datetime" },
    ],
    groups: [
      {
        title: "Page",
        fields: [
          ...bi("title", "Title", { required: true }),
          { name: "slug", label: "Slug", type: "text", help: "e.g. about, privacy-policy, terms-and-conditions" },
          {
            name: "pageType",
            label: "Page type",
            type: "select",
            options: [
              { value: "about", label: "About" },
              { value: "vision", label: "Vision and mission" },
              { value: "privacy", label: "Privacy policy" },
              { value: "terms", label: "Terms" },
              { value: "disclaimer", label: "Disclaimer" },
              { value: "custom", label: "Custom" },
            ],
          },
          { name: "status", label: "Status", type: "select", options: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }] },
          { name: "content.en", label: "Content (English)", type: "richtext", full: true },
          { name: "content.hi", label: "Content (हिंदी)", type: "richtext", full: true },
          { name: "seo.title", label: "SEO title", type: "text" },
          { name: "seo.description", label: "SEO description", type: "textarea", full: true },
        ],
      },
    ],
  },

  candidates: {
    key: "candidates",
    label: "Candidates",
    singular: "Candidate",
    description: "Registered candidates. Access is restricted and exports are audited.",
    module: "candidates",
    model: "Candidate",
    titlePath: "fullName",
    softDelete: true,
    autoId: { field: "registrationId", prefix: "BRS" },
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["fullName", "registrationId", "email", "mobile", "city", "skills"],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "active", label: "Active" },
          { value: "archived", label: "Archived" },
          { value: "deleted_request", label: "Deletion requested" },
        ],
      },
      {
        name: "highestQualification",
        label: "Qualification",
        options: ["8th", "10th", "12th", "ITI", "Diploma", "Graduate", "Post graduate"].map((v) => ({ value: v, label: v })),
      },
    ],
    columns: [
      { path: "registrationId", label: "Reg. ID" },
      { path: "fullName", label: "Name" },
      { path: "mobile", label: "Mobile" },
      { path: "city", label: "City" },
      { path: "state", label: "State", hiddenByDefault: true },
      { path: "highestQualification", label: "Qualification" },
      { path: "workExperienceYears", label: "Exp. (yrs)", kind: "number", hiddenByDefault: true },
      { path: "status", label: "Status", kind: "badge" },
      { path: "createdAt", label: "Registered", kind: "date" },
    ],
    rowActions: [
      { id: "archive", label: "Archive", permission: "edit", confirm: "Archive this candidate?" },
      { id: "restore", label: "Restore", permission: "edit" },
      {
        id: "erase",
        label: "Erase personal data",
        permission: "delete",
        confirm: "This permanently anonymizes the candidate record (data deletion request). Continue?",
        destructive: true,
      },
    ],
    extraLinks: [
      { label: "Applications", hrefPattern: "/admin/applications?candidate={id}" },
      { label: "Event registrations", hrefPattern: "/admin/registrations?candidate={id}" },
    ],
    groups: [
      {
        title: "Personal",
        fields: [
          { name: "fullName", label: "Full name", type: "text", required: true },
          { name: "mobile", label: "Mobile", type: "text", required: true },
          { name: "whatsapp", label: "WhatsApp", type: "text" },
          { name: "email", label: "Email", type: "text" },
          { name: "dateOfBirth", label: "Date of birth", type: "date" },
          { name: "state", label: "State", type: "text" },
          { name: "district", label: "District", type: "text" },
          { name: "city", label: "City", type: "text" },
          { name: "currentLocation", label: "Current location", type: "text" },
        ],
      },
      {
        title: "Professional",
        fields: [
          { name: "highestQualification", label: "Highest qualification", type: "text" },
          { name: "specialization", label: "Specialization", type: "text" },
          { name: "skills", label: "Skills", type: "tags" },
          { name: "workExperienceYears", label: "Experience (years)", type: "number", min: 0 },
          { name: "preferredJobRole", label: "Preferred job role", type: "text" },
          { name: "preferredJobLocation", label: "Preferred job location", type: "text" },
          { name: "expectedSalary", label: "Expected salary", type: "number", min: 0 },
          { name: "preferredEmploymentType", label: "Preferred employment type", type: "text" },
          { name: "willingToRelocate", label: "Willing to relocate", type: "checkbox" },
          { name: "selectedEvent", label: "Selected event", type: "ref", ref: "events" },
        ],
      },
      {
        title: "Administration",
        fields: [
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "active", label: "Active" },
              { value: "archived", label: "Archived" },
              { value: "deleted_request", label: "Deletion requested" },
            ],
          },
          { name: "consentAccepted", label: "Consent recorded", type: "checkbox" },
          { name: "internalNotes", label: "Internal notes", type: "textarea", full: true },
        ],
      },
    ],
  },

  applications: {
    key: "applications",
    label: "Applications",
    singular: "Application",
    description: "Job applications with status workflow, interview scheduling and feedback.",
    module: "applications",
    model: "JobApplication",
    titlePath: "status",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["status", "notes"],
    populate: [
      { path: "candidate", select: "fullName registrationId mobile" },
      { path: "job", select: "title" },
      { path: "company", select: "name" },
      { path: "event", select: "title" },
    ],
    filters: [{ name: "status", label: "Status", options: APPLICATION_STATUSES }],
    columns: [
      { path: "candidate", label: "Candidate", kind: "ref", refLabel: "fullName" },
      { path: "job", label: "Job", kind: "ref", refLabel: "title" },
      { path: "company", label: "Company", kind: "ref", refLabel: "name" },
      { path: "event", label: "Event", kind: "ref", refLabel: "title", hiddenByDefault: true },
      { path: "status", label: "Status", kind: "badge" },
      { path: "interviewAt", label: "Interview", kind: "datetime" },
      { path: "createdAt", label: "Applied", kind: "date" },
    ],
    rowActions: [
      { id: "shortlist", label: "Shortlist", permission: "edit" },
      { id: "select", label: "Mark selected", permission: "edit" },
      { id: "reject", label: "Reject", permission: "edit", confirm: "Reject this application?" },
      { id: "joined", label: "Mark joined (placement)", permission: "edit" },
    ],
    groups: [
      {
        title: "Application",
        fields: [
          { name: "candidate", label: "Candidate", type: "ref", ref: "candidates", required: true, createOnly: true },
          { name: "job", label: "Job", type: "ref", ref: "jobs", required: true, createOnly: true },
          { name: "status", label: "Status", type: "select", options: APPLICATION_STATUSES },
          { name: "interviewAt", label: "Interview schedule", type: "datetime" },
          { name: "interviewFeedback", label: "Interview feedback", type: "textarea", full: true },
          { name: "notes", label: "Internal notes", type: "textarea", full: true },
        ],
      },
    ],
  },

  employers: {
    key: "employers",
    label: "Employer requests",
    singular: "Employer request",
    description: "Employer registration requests. Approve, reject or convert into a company profile.",
    module: "employers",
    model: "EmployerRequest",
    titlePath: "companyName",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["companyName", "contactPerson", "email", "phone", "industry"],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
          { value: "rejected", label: "Rejected" },
          { value: "converted", label: "Converted" },
        ],
      },
    ],
    columns: [
      { path: "companyName", label: "Company" },
      { path: "contactPerson", label: "Contact" },
      { path: "email", label: "Email" },
      { path: "phone", label: "Phone" },
      { path: "vacancies", label: "Vacancies", kind: "number" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "createdAt", label: "Received", kind: "date" },
    ],
    rowActions: [
      { id: "approve", label: "Approve", permission: "edit", confirm: "Approve this employer request and notify them?" },
      { id: "reject", label: "Reject", permission: "edit", confirm: "Reject this employer request and notify them?" },
      { id: "convert", label: "Convert to company + job", permission: "create", confirm: "Create a company profile and a draft job from this request?" },
    ],
    canCreate: false,
    groups: [
      {
        title: "Company",
        fields: [
          { name: "companyName", label: "Company name", type: "text", required: true },
          { name: "industry", label: "Industry", type: "text" },
          { name: "website", label: "Website", type: "text" },
          { name: "contactPerson", label: "Contact person", type: "text" },
          { name: "designation", label: "Designation", type: "text" },
          { name: "email", label: "Email", type: "text" },
          { name: "phone", label: "Phone", type: "text" },
          { name: "officeAddress", label: "Office address", type: "textarea", full: true },
        ],
      },
      {
        title: "Requirement",
        fields: [
          { name: "hiringRequirements", label: "Hiring requirements", type: "textarea", full: true },
          { name: "requiredQualifications", label: "Required qualifications", type: "textarea", full: true },
          { name: "vacancies", label: "Vacancies", type: "number" },
          { name: "workLocation", label: "Work location", type: "text" },
          { name: "salaryRange", label: "Salary range", type: "text" },
          { name: "additionalRequirements", label: "Additional requirements", type: "textarea", full: true },
        ],
      },
      {
        title: "Review",
        fields: [
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "converted", label: "Converted" },
            ],
          },
          { name: "internalNotes", label: "Internal notes", type: "textarea", full: true },
        ],
      },
    ],
  },

  registrations: {
    key: "registrations",
    label: "Event registrations",
    singular: "Registration",
    description: "Event-wise registrations with check-in, attendance and desk assignment.",
    module: "registrations",
    model: "EventRegistration",
    titlePath: "registrationId",
    autoId: { field: "registrationId", prefix: "EVT" },
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: ["registrationId"],
    populate: [
      { path: "event", select: "title" },
      { path: "candidate", select: "fullName mobile registrationId" },
      { path: "assignedDesk", select: "deskNumber" },
    ],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "registered", label: "Registered" },
          { value: "confirmed", label: "Confirmed" },
          { value: "checked_in", label: "Checked in" },
          { value: "attended", label: "Attended" },
          { value: "cancelled", label: "Cancelled" },
        ],
      },
    ],
    columns: [
      { path: "registrationId", label: "Registration" },
      { path: "candidate", label: "Candidate", kind: "ref", refLabel: "fullName" },
      { path: "event", label: "Event", kind: "ref", refLabel: "title" },
      { path: "assignedDesk", label: "Desk", kind: "ref", refLabel: "deskNumber" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "checkedInAt", label: "Checked in", kind: "datetime" },
    ],
    rowActions: [
      { id: "confirm", label: "Confirm", permission: "edit" },
      { id: "check_in", label: "Check in", permission: "edit" },
      { id: "attended", label: "Mark attended", permission: "edit" },
    ],
    extraLinks: [{ label: "Print slip", hrefPattern: "/admin/registrations/{id}/slip" }],
    groups: [
      {
        title: "Registration",
        fields: [
          { name: "event", label: "Event", type: "ref", ref: "events", required: true, createOnly: true },
          { name: "candidate", label: "Candidate", type: "ref", ref: "candidates", required: true, createOnly: true },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "registered", label: "Registered" },
              { value: "confirmed", label: "Confirmed" },
              { value: "checked_in", label: "Checked in" },
              { value: "attended", label: "Attended" },
              { value: "cancelled", label: "Cancelled" },
            ],
          },
          { name: "assignedDesk", label: "Interview desk", type: "ref", ref: "desks" },
        ],
      },
    ],
  },

  enquiries: {
    key: "enquiries",
    label: "Enquiries",
    singular: "Enquiry",
    description: "Contact, candidate and employer enquiries.",
    module: "enquiries",
    model: "ContactEnquiry",
    titlePath: "subject",
    defaultSort: { field: "createdAt", dir: -1 },
    searchFields: [
      "name",
      "email",
      "phone",
      "subject",
      "message",
      "cityState",
      "qualification",
      "interestedCountry",
      "preferredWork",
    ],
    filters: [
      {
        name: "status",
        label: "Status",
        options: [
          { value: "new", label: "New" },
          { value: "contacted", label: "Contacted" },
          { value: "in_progress", label: "In progress" },
          { value: "approved", label: "Approved" },
          { value: "rejected", label: "Rejected" },
          { value: "resolved", label: "Resolved" },
        ],
      },
      {
        name: "type",
        label: "Type",
        options: [
          { value: "general", label: "General" },
          { value: "candidate", label: "Candidate" },
          { value: "employer", label: "Employer" },
        ],
      },
      {
        name: "isRead",
        label: "Read",
        options: [
          { value: "false", label: "Unread" },
          { value: "true", label: "Read" },
        ],
      },
    ],
    columns: [
      { path: "name", label: "Name" },
      { path: "phone", label: "Mobile" },
      { path: "gender", label: "Gender" },
      { path: "age", label: "Age", kind: "number" },
      { path: "interestedCountry", label: "Interested country" },
      { path: "preferredWork", label: "Preferred work" },
      { path: "workExperience", label: "Experience" },
      { path: "subject", label: "Subject" },
      { path: "type", label: "Type", kind: "badge" },
      { path: "status", label: "Status", kind: "badge" },
      { path: "isRead", label: "Read", kind: "bool" },
      { path: "createdAt", label: "Received", kind: "datetime" },
    ],
    rowActions: [{ id: "resolve", label: "Mark resolved", permission: "edit" }],
    canCreate: false,
    groups: [
      {
        title: "Enquiry",
        fields: [
          { name: "name", label: "Name", type: "text" },
          { name: "email", label: "Email", type: "text" },
          { name: "phone", label: "Phone", type: "text" },
          { name: "subject", label: "Subject", type: "text" },
          { name: "message", label: "Message", type: "textarea", full: true },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "new", label: "New" },
              { value: "contacted", label: "Contacted" },
              { value: "in_progress", label: "In progress" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "resolved", label: "Resolved" },
            ],
          },
          { name: "isRead", label: "Read", type: "checkbox" },
          { name: "internalNotes", label: "Internal notes", type: "textarea", full: true },
        ],
      },
    ],
  },
};

export function getResource(key: string): ResourceConfig | undefined {
  return resources[key];
}

export function resourceKeys() {
  return Object.keys(resources);
}
