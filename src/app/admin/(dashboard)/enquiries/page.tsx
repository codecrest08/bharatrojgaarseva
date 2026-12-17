import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { connectDB } from "@/lib/db/mongoose";
import { ContactEnquiry } from "@/models";
import { PageHeader } from "@/components/admin/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { escapeRegex } from "@/lib/admin/resource-utils";

const statuses = ["new", "pending", "contacted", "in_progress", "approved", "rejected", "resolved"] as const;
const statusLabels: Record<string, string> = {
  new: "New",
  pending: "Pending",
  contacted: "Contacted",
  in_progress: "In Progress",
  approved: "Approved",
  rejected: "Rejected",
  resolved: "Resolved",
};

function dateLabel(value: Date | string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

function pageHref(params: { q: string; status: string; sort: string }, page: number) {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.status) query.set("status", params.status);
  query.set("sort", params.sort);
  query.set("page", String(page));
  return `/admin/enquiries?${query.toString()}`;
}

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; sort?: string; page?: string }>;
}) {
  await requireAdmin("enquiries", "view");
  const search = await searchParams;
  const q = (search.q || "").trim().slice(0, 100);
  const status = statuses.includes(search.status as (typeof statuses)[number]) ? search.status! : "";
  const sort = ["createdAt", "name", "status", "age"].includes(search.sort || "") ? search.sort! : "createdAt";
  const requestedPage = Math.max(1, Number.parseInt(search.page || "1", 10) || 1);
  const pageSize = 20;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { name: pattern },
      { phone: pattern },
      { interestedCountry: pattern },
      { preferredWork: pattern },
      { qualification: pattern },
    ];
  }

  await connectDB();
  const total = await ContactEnquiry.countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const rows = await ContactEnquiry.find(filter)
    .select("name phone gender age interestedCountry preferredWork workExperience status enquiryKind createdAt")
    .sort({ [sort]: sort === "createdAt" ? -1 : 1, _id: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .lean();

  return (
    <div className="space-y-6">
      <PageHeader title="Enquiry management" description="Review employment and contact enquiries, update follow-ups, and securely access submitted documents." />
      <Card>
        <CardHeader><CardTitle>Search, filter and sort</CardTitle></CardHeader>
        <CardContent>
          <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_180px_auto]">
            <input name="q" aria-label="Search enquiries" defaultValue={q} placeholder="Name, mobile, country or work type" className="h-10 min-w-0 rounded-xl border border-input bg-white px-3 text-sm" />
            <select name="status" defaultValue={status} className="h-10 rounded-xl border border-input bg-white px-3 text-sm">
              <option value="">All statuses</option>
              {statuses.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
            </select>
            <select name="sort" defaultValue={sort} className="h-10 rounded-xl border border-input bg-white px-3 text-sm">
              <option value="createdAt">Newest first</option>
              <option value="name">Name</option>
              <option value="age">Age</option>
              <option value="status">Status</option>
            </select>
            <button type="submit" className="h-10 rounded-xl bg-primary px-4 text-sm font-semibold text-white">Apply</button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{total} enquiries</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Interested Country</TableHead>
                  <TableHead>Preferred Work</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={String(row._id)}>
                    <TableCell className="font-medium">{row.name || "—"}</TableCell>
                    <TableCell>{row.phone || "—"}</TableCell>
                    <TableCell className="capitalize">{row.gender || "—"}</TableCell>
                    <TableCell>{row.age ?? "—"}</TableCell>
                    <TableCell>{row.interestedCountry || "—"}</TableCell>
                    <TableCell>{row.preferredWork || row.subject || "—"}</TableCell>
                    <TableCell className="capitalize">{row.workExperience || "—"}</TableCell>
                    <TableCell>{statusLabels[String(row.status)] || String(row.status || "New")}</TableCell>
                    <TableCell>{dateLabel(row.createdAt)}</TableCell>
                    <TableCell><Link className="font-semibold text-primary hover:underline" href={`/admin/enquiries/${row._id}`}>View</Link></TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 ? (
                  <TableRow><TableCell colSpan={10} className="py-8 text-center text-muted-foreground">No enquiries found.</TableCell></TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">Page {page} of {pages}</p>
            <div className="flex gap-2">
              {page > 1 ? <Link className="rounded-lg border px-3 py-2 hover:bg-muted" href={pageHref({ q, status, sort }, page - 1)}>Previous</Link> : null}
              {page < pages ? <Link className="rounded-lg border px-3 py-2 hover:bg-muted" href={pageHref({ q, status, sort }, page + 1)}>Next</Link> : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
