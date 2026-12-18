import type { AdminRole } from "@/types";

export function roleLabel(role?: AdminRole) {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "content_manager":
      return "Content Manager";
    case "event_manager":
      return "Event Manager";
    case "recruitment_manager":
      return "Recruitment Manager";
    case "support_executive":
      return "Support Executive";
    case "employer":
      return "Employer";
    default:
      return "Admin";
  }
}
