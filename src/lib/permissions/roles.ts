import type { AdminRole, PermissionAction } from "@/types";

export type ModuleKey =
  | "dashboard"
  | "homepage"
  | "banners"
  | "events"
  | "desks"
  | "companies"
  | "jobs"
  | "candidates"
  | "applications"
  | "employers"
  | "registrations"
  | "upskilling"
  | "partners"
  | "team"
  | "gallery"
  | "media"
  | "testimonials"
  | "faqs"
  | "enquiries"
  | "navigation"
  | "pages"
  | "media_library"
  | "email_logs"
  | "settings"
  | "admins";

const ALL: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
  "publish",
  "export",
  "manage_settings",
];

const CONTENT: PermissionAction[] = ["view", "create", "edit", "delete", "publish"];
const RECRUIT: PermissionAction[] = ["view", "create", "edit", "delete", "publish", "export"];
const SUPPORT: PermissionAction[] = ["view", "edit", "export"];

const roleMatrix: Record<AdminRole, Partial<Record<ModuleKey, PermissionAction[]>>> = {
  super_admin: Object.fromEntries(
    (
      [
        "dashboard",
        "homepage",
        "banners",
        "events",
        "desks",
        "companies",
        "jobs",
        "candidates",
        "applications",
        "employers",
        "registrations",
        "upskilling",
        "partners",
        "team",
        "gallery",
        "media",
        "testimonials",
        "faqs",
        "enquiries",
        "navigation",
        "pages",
        "media_library",
        "email_logs",
        "settings",
        "admins",
      ] as ModuleKey[]
    ).map((m) => [m, ALL])
  ),
  content_manager: {
    dashboard: ["view"],
    homepage: CONTENT,
    banners: CONTENT,
    upskilling: CONTENT,
    partners: CONTENT,
    team: CONTENT,
    gallery: CONTENT,
    media: CONTENT,
    testimonials: CONTENT,
    faqs: CONTENT,
    navigation: CONTENT,
    pages: CONTENT,
    media_library: ["view", "create", "edit", "delete"],
  },
  event_manager: {
    dashboard: ["view"],
    events: [...CONTENT, "export"],
    desks: [...CONTENT, "export"],
    registrations: RECRUIT,
    companies: ["view", "edit"],
    jobs: ["view", "edit"],
    gallery: CONTENT,
    media_library: ["view", "create", "edit"],
  },
  recruitment_manager: {
    dashboard: ["view"],
    companies: RECRUIT,
    jobs: RECRUIT,
    candidates: RECRUIT,
    applications: RECRUIT,
    employers: RECRUIT,
    registrations: RECRUIT,
    media_library: ["view", "create"],
  },
  support_executive: {
    dashboard: ["view"],
    enquiries: SUPPORT,
    candidates: ["view", "edit"],
    applications: ["view", "edit"],
    registrations: ["view", "edit"],
    email_logs: ["view"],
  },
  employer: {
    jobs: ["view", "create", "edit", "publish"],
    events: ["view", "create", "edit", "publish"],
  },
};

export function can(
  role: AdminRole | undefined,
  module: ModuleKey,
  action: PermissionAction
): boolean {
  if (!role) return false;
  const actions = roleMatrix[role]?.[module];
  return Boolean(actions?.includes(action));
}

export function requirePermission(
  role: AdminRole | undefined,
  module: ModuleKey,
  action: PermissionAction
) {
  if (!can(role, module, action)) {
    throw new Error("Forbidden");
  }
}
