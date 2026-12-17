import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { ApplicationDecisionForm } from "@/app/admin/(dashboard)/applications/decision-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { isObjectId } from "@/lib/admin/resource-utils";
import { can } from "@/lib/permissions/roles";
import { connectDB } from "@/lib/db/mongoose";
import { ContactEnquiry, JobApplication } from "@/models";

type Localized = { en?: string; hi?: string };
type Person = {
  fullName?: string;
  registrationId?: string;
  mobile?: string;
  email?: string;
  dateOfBirth?: Date | string;
  state?: string;
  district?: string;
  city?: string;
  currentLocation?: string;
  highestQualification?: string;
  specialization?: string;
  skills?: string[];
  workExperienceYears?: number;
  preferredJobRole?: string;
  preferredJobLocation?: string;
  expectedSalary?: number;
  preferredEmploymentType?: string;
  willingToRelocate?: boolean;
};
type JobInfo = {
  title?: Localized;
  trade?: string;
  interviewLocation?: string;
  interviewAt?: Date | string;
  salary?: string;
};
type HistoryEntry = { status?: string; note?: string; at?: Date | string; by?: unknown };
type JobApplicationInfo = {
  applicationId?: string;
  status?: string;
  createdAt?: Date | string;
  approvedAt?: Date | string;
  rejectedAt?: Date | string;
  rejectionReason?: string;
  candidate?: Person;
  job?: JobInfo;
  timeline?: HistoryEntry[];
};
type EmploymentEnquiryInfo = {
  applicationId?: string;
  status?: string;
  createdAt?: Date | string;
  approvedAt?: Date | string;
  rejectedAt?: Date | string;
  rejectionReason?: string;
  name?: string;
  email?: string;
  phone?: string;
  gender?: string;
  dateOfBirth?: Date | string;
  age?: number;
  cityState?: string;
  qualification?: string;
  interestedCountry?: string;
  preferredWork?: string;
  workExperience?: string;
  hasPassport?: boolean;
  aadhaarAsset?: unknown;
  passportAsset?: unknown;
  statusHistory?: HistoryEntry[];
};

function dateLabel(value?: Date | string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

function localized(value?: Localized) {
  return value?.en || value?.hi || "";
}

function Detail({ label, value }: { label: string; value: unknown }) {
  const text = Array.isArray(value) ? value.join(", ") : value;
  return (
    <div className="min-w-0 rounded-xl border bg-white p-3">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold">{text ? String(text) : "—"}</dd>
    </div>
  );
}

function History({ entries }: { entries: HistoryEntry[] }) {
  if (!entries.length) return <p className="text-sm text-muted-foreground">No status changes recorded.</p>;
  return (
    <ol className="space-y-3">
      {entries.map((entry, index) => (
        <li key={`${entry.status}-${index}`} className="border-l-2 border-slate-200 pl-3">
          <p className="text-sm font-semibold capitalize">{String(entry.status || "").replaceAll("_", " ")}</p>
          <p className="text-xs text-muted-foreground">{dateLabel(entry.at)}</p>
          {entry.note ? <p className="mt-1 whitespace-pre-wrap text-sm">{entry.note}</p> : null}
        </li>
      ))}
    </ol>
  );
}

export default async function ApplicationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin("applications", "view");
  const { id: routeId } = await params;
  const match = /^(job|enquiry)-([a-f0-9]{24})$/i.exec(routeId);
  if (!match) notFound();

  const kind = match[1].toLowerCase() as "job" | "enquiry";
  const id = match[2];
  if (!isObjectId(id)) notFound();
  await connectDB();

  if (kind === "enquiry") {
    if (!can(session.user.role, "enquiries", "view")) notFound();
    const enquiry = await ContactEnquiry.findOne({
      _id: id,
      enquiryKind: "employment",
    }).lean<EmploymentEnquiryInfo>();
    if (!enquiry) notFound();

    return (
      <div className="space-y-6">
        <PageHeader
          title={enquiry.applicationId || `APP-${id.slice(-8).toUpperCase()}`}
          description={`Employment enquiry received ${dateLabel(enquiry.createdAt)}.`}
        />
        <Button asChild variant="outline"><Link href="/admin/applications">Back to applications</Link></Button>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Card>
            <CardHeader><CardTitle>Applicant details</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Detail label="Full name" value={enquiry.name} />
                <Detail label="Mobile number" value={enquiry.phone} />
                <Detail label="Email address" value={enquiry.email} />
                <Detail label="Gender" value={enquiry.gender} />
                <Detail label="Date of birth" value={dateLabel(enquiry.dateOfBirth)} />
                <Detail label="Age" value={enquiry.age} />
                <Detail label="Current city and state" value={enquiry.cityState} />
                <Detail label="Education" value={enquiry.qualification} />
                <Detail label="Interested country" value={enquiry.interestedCountry} />
                <Detail label="Preferred work" value={enquiry.preferredWork} />
                <Detail label="Work experience" value={enquiry.workExperience} />
                <Detail label="Passport available" value={enquiry.hasPassport ? "Yes" : "No"} />
              </dl>
            </CardContent>
          </Card>
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Decision</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm">Current status: <strong className="capitalize">{String(enquiry.status || "pending").replaceAll("_", " ")}</strong></p>
                {enquiry.approvedAt ? <p className="text-sm text-muted-foreground">Approved: {dateLabel(enquiry.approvedAt)}</p> : null}
                {enquiry.rejectedAt ? <p className="text-sm text-muted-foreground">Rejected: {dateLabel(enquiry.rejectedAt)}</p> : null}
                {enquiry.rejectionReason ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
                    <p className="font-semibold text-red-800">Rejection reason</p>
                    <p className="mt-1 whitespace-pre-wrap text-red-700">{enquiry.rejectionReason}</p>
                  </div>
                ) : null}
                <ApplicationDecisionForm id={id} kind="enquiry" status={String(enquiry.status || "pending")} canDecide={can(session.user.role, "enquiries", "edit")} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Private documents</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {enquiry.aadhaarAsset ? (
                  <Button asChild variant="outline" className="w-full">
                    <a href={`/api/admin/enquiries/${id}/documents/aadhaar`} target="_blank" rel="noopener noreferrer">View Aadhaar copy</a>
                  </Button>
                ) : <p className="text-sm text-muted-foreground">No Aadhaar copy provided.</p>}
                {enquiry.passportAsset ? (
                  <Button asChild variant="outline" className="w-full">
                    <a href={`/api/admin/enquiries/${id}/documents/passport`} target="_blank" rel="noopener noreferrer">View passport copy</a>
                  </Button>
                ) : <p className="text-sm text-muted-foreground">No passport copy provided.</p>}
                <p className="text-xs text-muted-foreground">Documents are served through the existing authorized enquiry document endpoint.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Status history</CardTitle></CardHeader>
              <CardContent><History entries={enquiry.statusHistory || []} /></CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const application = await JobApplication.findById(id)
    .populate(
      "candidate",
      "fullName registrationId mobile email dateOfBirth state district city currentLocation highestQualification specialization skills workExperienceYears preferredJobRole preferredJobLocation expectedSalary preferredEmploymentType willingToRelocate"
    )
    .populate("job", "title trade interviewLocation interviewAt salary")
    .lean<JobApplicationInfo>();
  if (!application) notFound();
  const candidate = application.candidate || {};
  const job = application.job || {};
  const applicationId = application.applicationId || `APP-${id.slice(-8).toUpperCase()}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={applicationId}
        description={`Vacancy application received ${dateLabel(application.createdAt)}.`}
      />
      <Button asChild variant="outline"><Link href="/admin/applications">Back to applications</Link></Button>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Personal and contact information</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Detail label="Full name" value={candidate.fullName} />
                <Detail label="Registration ID" value={candidate.registrationId} />
                <Detail label="Mobile number" value={candidate.mobile} />
                <Detail label="Email address" value={candidate.email} />
                <Detail label="Date of birth" value={dateLabel(candidate.dateOfBirth)} />
                <Detail label="State" value={candidate.state} />
                <Detail label="District" value={candidate.district} />
                <Detail label="City" value={candidate.city} />
                <Detail label="Current location" value={candidate.currentLocation} />
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Education and professional details</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Detail label="Highest qualification" value={candidate.highestQualification} />
                <Detail label="Specialization" value={candidate.specialization} />
                <Detail label="Skills" value={candidate.skills || []} />
                <Detail label="Experience (years)" value={candidate.workExperienceYears} />
                <Detail label="Preferred job role" value={candidate.preferredJobRole} />
                <Detail label="Preferred job location" value={candidate.preferredJobLocation} />
                <Detail label="Expected salary" value={candidate.expectedSalary} />
                <Detail label="Preferred employment type" value={candidate.preferredEmploymentType} />
                <Detail label="Willing to relocate" value={candidate.willingToRelocate ? "Yes" : "No"} />
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Vacancy</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-2">
                <Detail label="Trade / profile" value={job.trade} />
                <Detail label="Vacancy" value={localized(job.title)} />
                <Detail label="Interview location" value={job.interviewLocation} />
                <Detail label="Interview date and time" value={dateLabel(job.interviewAt)} />
                <Detail label="Salary" value={job.salary} />
              </dl>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Decision</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">Current status: <strong className="capitalize">{String(application.status || "pending").replaceAll("_", " ")}</strong></p>
              {application.approvedAt ? <p className="text-sm text-muted-foreground">Approved: {dateLabel(application.approvedAt)}</p> : null}
              {application.rejectedAt ? <p className="text-sm text-muted-foreground">Rejected: {dateLabel(application.rejectedAt)}</p> : null}
              {application.rejectionReason ? (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
                  <p className="font-semibold text-red-800">Rejection reason</p>
                  <p className="mt-1 whitespace-pre-wrap text-red-700">{application.rejectionReason}</p>
                </div>
              ) : null}
              <ApplicationDecisionForm id={id} kind="job" status={String(application.status || "pending")} canDecide={can(session.user.role, "applications", "edit")} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Status history</CardTitle></CardHeader>
            <CardContent><History entries={application.timeline || []} /></CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
