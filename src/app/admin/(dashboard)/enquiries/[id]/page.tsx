import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryManagementForm } from "@/components/admin/enquiry-management-form";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { isObjectId } from "@/lib/admin/resource-utils";
import { connectDB } from "@/lib/db/mongoose";
import { ContactEnquiry } from "@/models";

function displayDate(value?: Date | string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
}

function Detail({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="min-w-0 rounded-xl border bg-white p-3">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold">{value ? String(value) : "—"}</dd>
    </div>
  );
}

export default async function EnquiryDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("enquiries", "view");
  const { id } = await params;
  if (!isObjectId(id)) notFound();

  await connectDB();
  const enquiry = await ContactEnquiry.findById(id).lean();
  if (!enquiry) notFound();

  const hasPassportCopy = Boolean(enquiry.passportAsset);
  const hasAadhaarCopy = Boolean(enquiry.aadhaarAsset);

  return (
    <div className="space-y-6">
      <PageHeader
        title={enquiry.enquiryKind === "employment" ? "Employment enquiry" : "Contact enquiry"}
        description={`Received ${displayDate(enquiry.createdAt)}.`}
      />
      <Button asChild variant="outline"><Link href="/admin/enquiries">Back to enquiries</Link></Button>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader><CardTitle>Submitted details</CardTitle></CardHeader>
          <CardContent>
            <dl className="grid gap-3 sm:grid-cols-2">
              <Detail label="Full Name" value={enquiry.name} />
              <Detail label="Mobile Number" value={enquiry.phone} />
              <Detail label="Gender" value={enquiry.gender} />
              <Detail label="Date of Birth" value={displayDate(enquiry.dateOfBirth)} />
              <Detail label="Age" value={enquiry.age} />
              <Detail label="Current City & State" value={enquiry.cityState} />
              <Detail label="Educational Qualification" value={enquiry.qualification} />
              <Detail label="Interested Country" value={enquiry.interestedCountry} />
              <Detail label="Preferred Type of Work" value={enquiry.preferredWork || enquiry.subject} />
              <Detail label="Work Experience" value={enquiry.workExperience} />
              <Detail label="Passport Available" value={enquiry.hasPassport ? "Yes" : enquiry.enquiryKind === "employment" ? "No" : "—"} />
              <Detail label="Submission type" value={enquiry.enquiryKind || enquiry.type} />
              {enquiry.message && enquiry.enquiryKind !== "employment" ? (
                <div className="rounded-xl border bg-white p-3 sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">Message</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm">{enquiry.message}</dd>
                </div>
              ) : null}
            </dl>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Private documents</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {hasAadhaarCopy ? (
                <Button asChild variant="outline" className="w-full">
                  <a href={`/api/admin/enquiries/${id}/documents/aadhaar`} target="_blank" rel="noopener noreferrer">View Aadhaar copy</a>
                </Button>
              ) : <p className="text-sm text-muted-foreground">No Aadhaar copy provided.</p>}
              {hasPassportCopy ? (
                <Button asChild variant="outline" className="w-full">
                  <a href={`/api/admin/enquiries/${id}/documents/passport`} target="_blank" rel="noopener noreferrer">View passport copy</a>
                </Button>
              ) : <p className="text-sm text-muted-foreground">No passport copy provided.</p>}
              <p className="text-xs text-muted-foreground">Document access is restricted to administrators with enquiry view permission.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Status and follow-up</CardTitle></CardHeader>
            <CardContent>
                <EnquiryManagementForm
                  id={id}
                  status={String(enquiry.status || "new")}
                  internalNotes={String(enquiry.internalNotes || "")}
                  rejectionReason={String(enquiry.rejectionReason || "")}
                />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
