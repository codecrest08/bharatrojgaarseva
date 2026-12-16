import type { ModuleKey } from "@/lib/permissions/roles";
import {
  LayoutDashboard,
  Home,
  Image,
  CalendarDays,
  LayoutGrid,
  Building2,
  Briefcase,
  Users,
  FileText,
  Handshake,
  ClipboardList,
  GraduationCap,
  BadgeCheck,
  UserRound,
  Images,
  Newspaper,
  MessageSquareQuote,
  CircleHelp,
  Mail,
  Menu,
  FileStack,
  Library,
  ScrollText,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  href: string;
  label: string;
  module: ModuleKey;
  icon: LucideIcon;
};

export const adminNavItems: AdminNavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", module: "dashboard", icon: LayoutDashboard },
  { href: "/admin/homepage", label: "Homepage", module: "homepage", icon: Home },
  { href: "/admin/banners", label: "Banners", module: "banners", icon: Image },
  { href: "/admin/events", label: "Events", module: "events", icon: CalendarDays },
  { href: "/admin/desks", label: "Desks", module: "desks", icon: LayoutGrid },
  { href: "/admin/companies", label: "Companies", module: "companies", icon: Building2 },
  { href: "/admin/jobs", label: "Vacancies", module: "jobs", icon: Briefcase },
  { href: "/admin/candidates", label: "Candidates", module: "candidates", icon: Users },
  { href: "/admin/applications", label: "Applications", module: "applications", icon: FileText },
  { href: "/admin/employers", label: "Employers", module: "employers", icon: Handshake },
  { href: "/admin/registrations", label: "Registrations", module: "registrations", icon: ClipboardList },
  { href: "/admin/upskilling", label: "Upskilling", module: "upskilling", icon: GraduationCap },
  { href: "/admin/partners", label: "Partners", module: "partners", icon: BadgeCheck },
  { href: "/admin/team", label: "Team", module: "team", icon: UserRound },
  { href: "/admin/gallery", label: "Gallery", module: "gallery", icon: Images },
  { href: "/admin/media", label: "Media", module: "media", icon: Newspaper },
  { href: "/admin/testimonials", label: "Testimonials", module: "testimonials", icon: MessageSquareQuote },
  { href: "/admin/faqs", label: "FAQs", module: "faqs", icon: CircleHelp },
  { href: "/admin/enquiries", label: "Enquiries", module: "enquiries", icon: Mail },
  { href: "/admin/navigation", label: "Navigation", module: "navigation", icon: Menu },
  { href: "/admin/pages", label: "Pages", module: "pages", icon: FileStack },
  { href: "/admin/media-library", label: "Media Library", module: "media_library", icon: Library },
  { href: "/admin/email-logs", label: "Email Logs", module: "email_logs", icon: ScrollText },
  { href: "/admin/settings", label: "Settings", module: "settings", icon: Settings },
];
