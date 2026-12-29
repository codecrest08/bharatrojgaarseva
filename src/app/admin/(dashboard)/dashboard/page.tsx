import { requireAdmin } from "@/lib/admin/auth";
import { can } from "@/lib/permissions/roles";
import { connectDB } from "@/lib/db/mongoose";
import {
  Candidate,
  Company,
  ContactEnquiry,
  EmployerRequest,
  Event,
  Job,
  JobApplication,
  MediaAsset,
} from "@/models";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import { EnquiryPageAnalytics } from "@/components/admin/enquiry-page-analytics";
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Images,
  Layers,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from "lucide-react";

export const instant = false;

async function safeCount(fn: () => Promise<number>) {
  try {
    return await fn();
  } catch {
    return 0;
  }
}

export default async function AdminDashboardPage() {
  const session = await requireAdmin("dashboard", "view");

  let counts = {
    candidates: 0,
    companies: 0,
    jobs: 0,
    publishedJobs: 0,
    draftJobs: 0,
    closedJobs: 0,
    applications: 0,
    events: 0,
    enquiries: 0,
    totalEmploymentEnquiries: 0,
    newEnquiries: 0,
    contactedEnquiries: 0,
    approvedEnquiries: 0,
    rejectedEnquiries: 0,
    employers: 0,
    media: 0,
  };

  try {
    await connectDB();
    const [
      candidates,
      companies,
      jobs,
      publishedJobs,
      draftJobs,
      closedJobs,
      applications,
      events,
      enquiries,
      totalEmploymentEnquiries,
      newEnquiries,
      contactedEnquiries,
      approvedEnquiries,
      rejectedEnquiries,
      employers,
      media,
    ] = await Promise.all([
      safeCount(() => Candidate.countDocuments({ isDeleted: { $ne: true } })),
      safeCount(() => Company.countDocuments({ isDeleted: { $ne: true } })),
      safeCount(() => Job.countDocuments({ isDeleted: { $ne: true } })),
      safeCount(() => Job.countDocuments({ isDeleted: { $ne: true }, status: "published", hiringStatus: "open" })),
      safeCount(() => Job.countDocuments({ isDeleted: { $ne: true }, status: "draft" })),
      safeCount(() => Job.countDocuments({
        isDeleted: { $ne: true },
        $or: [{ status: "closed" }, { hiringStatus: "closed" }],
      })),
      safeCount(() => JobApplication.countDocuments()),
      safeCount(() => Event.countDocuments({ isDeleted: { $ne: true } })),
      safeCount(() => ContactEnquiry.countDocuments()),
      safeCount(() => ContactEnquiry.countDocuments({ enquiryKind: "employment" })),
      safeCount(() => ContactEnquiry.countDocuments({ enquiryKind: "employment", status: "new" })),
      safeCount(() => ContactEnquiry.countDocuments({ enquiryKind: "employment", status: "contacted" })),
      safeCount(() => ContactEnquiry.countDocuments({ enquiryKind: "employment", status: "approved" })),
      safeCount(() => ContactEnquiry.countDocuments({ enquiryKind: "employment", status: "rejected" })),
      safeCount(() => EmployerRequest.countDocuments()),
      safeCount(() => MediaAsset.countDocuments()),
    ]);
    counts = {
      candidates,
      companies,
      jobs,
      publishedJobs,
      draftJobs,
      closedJobs,
      applications,
      events,
      enquiries,
      totalEmploymentEnquiries,
      newEnquiries,
      contactedEnquiries,
      approvedEnquiries,
      rejectedEnquiries,
      employers,
      media,
    };
  } catch {
    // Keep empty/zero state when DB is unavailable
  }

  const cards = [
    { label: "Candidates", value: counts.candidates, icon: Users, gradient: "from-blue-500 to-indigo-600", border: "border-blue-100" },
    { label: "Companies", value: counts.companies, icon: Building2, gradient: "from-purple-500 to-fuchsia-600", border: "border-purple-100" },
    { label: "Total Vacancies", value: counts.jobs, icon: Briefcase, gradient: "from-cyan-500 to-blue-600", border: "border-cyan-100" },
    { label: "Published Vacancies", value: counts.publishedJobs, icon: CheckCircle2, gradient: "from-emerald-500 to-teal-600", border: "border-emerald-100" },
    { label: "Draft Vacancies", value: counts.draftJobs, icon: FileText, gradient: "from-amber-400 to-orange-500", border: "border-amber-100" },
    { label: "Closed Vacancies", value: counts.closedJobs, icon: XCircle, gradient: "from-rose-500 to-red-600", border: "border-rose-100" },
    { label: "Applications", value: counts.applications, icon: Layers, gradient: "from-indigo-500 to-purple-600", border: "border-indigo-100" },
    { label: "Events", value: counts.events, icon: Calendar, gradient: "from-pink-500 to-rose-500", border: "border-pink-100" },
    { label: "Enquiries", value: counts.enquiries, icon: Mail, gradient: "from-orange-500 to-amber-500", border: "border-orange-200" },
    { label: "Employment enquiries", value: counts.totalEmploymentEnquiries, icon: Send, gradient: "from-teal-500 to-emerald-500", border: "border-teal-200" },
    { label: "New enquiries", value: counts.newEnquiries, icon: Sparkles, gradient: "from-sky-400 to-blue-500", border: "border-sky-100" },
    { label: "Contacted enquiries", value: counts.contactedEnquiries, icon: Phone, gradient: "from-violet-500 to-purple-500", border: "border-violet-100" },
    { label: "Approved enquiries", value: counts.approvedEnquiries, icon: ShieldCheck, gradient: "from-green-500 to-emerald-600", border: "border-green-200" },
    { label: "Rejected enquiries", value: counts.rejectedEnquiries, icon: XCircle, gradient: "from-red-400 to-rose-600", border: "border-red-100" },
    { label: "Employer requests", value: counts.employers, icon: Clock, gradient: "from-yellow-400 to-orange-500", border: "border-yellow-100" },
    { label: "Media assets", value: counts.media, icon: Images, gradient: "from-fuchsia-500 to-pink-600", border: "border-fuchsia-200" },
  ];

  const barData = cards.map((c) => ({ name: c.label.split(" ")[0], count: c.value }));
  const lineData = [
    { name: "Candidates", count: counts.candidates },
    { name: "Jobs", count: counts.jobs },
    { name: "Apps", count: counts.applications },
    { name: "Events", count: counts.events },
    { name: "Enquiries", count: counts.enquiries },
  ];

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 p-6 text-white shadow-xl shadow-orange-500/20 sm:p-8">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-20 left-1/3 size-64 rounded-full bg-yellow-300/20 blur-2xl" />
        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="size-3.5" />
            Live Operations Overview
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-1.5 text-sm font-medium text-orange-50 sm:text-base">
            Live counts from MongoDB for भारत रोजगार मंच operations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className={`group relative overflow-hidden rounded-3xl border ${card.border} p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}>
              <CardHeader className="p-0 pb-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="text-sm font-medium text-slate-500">{card.label}</CardTitle>
                    <p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">{card.value}</p>
                  </div>
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                    <Icon className="size-5" />
                  </span>
                </div>
              </CardHeader>
              <div className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${card.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
            </Card>
          );
        })}
      </div>

      <DashboardCharts barData={barData} lineData={lineData} />
      {can(session.user.role, "enquiries", "view") ? <EnquiryPageAnalytics /> : null}
    </div>
  );
}
