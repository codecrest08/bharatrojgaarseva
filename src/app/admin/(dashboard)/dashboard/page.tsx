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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardCharts } from "@/components/admin/dashboard-charts";
import { PageHeader } from "@/components/admin/page-header";
import { EnquiryPageAnalytics } from "@/components/admin/enquiry-page-analytics";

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
    { label: "Candidates", value: counts.candidates },
    { label: "Companies", value: counts.companies },
    { label: "Total Vacancies", value: counts.jobs },
    { label: "Published Vacancies", value: counts.publishedJobs },
    { label: "Draft Vacancies", value: counts.draftJobs },
    { label: "Closed Vacancies", value: counts.closedJobs },
    { label: "Applications", value: counts.applications },
    { label: "Events", value: counts.events },
    { label: "Enquiries", value: counts.enquiries },
    { label: "Employment enquiries", value: counts.totalEmploymentEnquiries },
    { label: "New enquiries", value: counts.newEnquiries },
    { label: "Contacted enquiries", value: counts.contactedEnquiries },
    { label: "Approved enquiries", value: counts.approvedEnquiries },
    { label: "Rejected enquiries", value: counts.rejectedEnquiries },
    { label: "Employer requests", value: counts.employers },
    { label: "Media assets", value: counts.media },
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
    <div>
      <PageHeader
        title="Dashboard"
        description="Live counts from MongoDB for Bharat Rojgar Seva operations."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <DashboardCharts barData={barData} lineData={lineData} />
      {can(session.user.role, "enquiries", "view") ? <EnquiryPageAnalytics /> : null}
    </div>
  );
}
