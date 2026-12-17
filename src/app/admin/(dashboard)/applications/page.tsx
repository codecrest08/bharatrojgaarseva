import Link from "next/link";
import mongoose, { type PipelineStage } from "mongoose";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/admin/auth";
import { escapeRegex, isObjectId } from "@/lib/admin/resource-utils";
import { can } from "@/lib/permissions/roles";
import { Candidate, ContactEnquiry, Job, JobApplication } from "@/models";

const pageSize = 20;
const allowedStatuses = ["pending", "approved", "rejected"] as const;
const allowedTypes = ["job", "enquiry"] as const;
const allowedSorts = ["createdAt", "applicantName", "status"] as const;

type SearchParams = {
  q?: string;
  status?: string;
  type?: string;
  from?: string;
  to?: string;
  sort?: string;
  dir?: string;
  page?: string;
  job?: string;
  candidate?: string;
};

function dateBound(value: string | undefined, endOfDay = false) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function pageHref(params: SearchParams, page: number) {
  const query = new URLSearchParams();
  for (const key of ["q", "status", "type", "from", "to", "sort", "dir", "job", "candidate"] as const) {
    const value = params[key];
    if (value) query.set(key, value);
  }
  query.set("page", String(page));
  return `/admin/applications?${query.toString()}`;
}

function applicationStatusExpression() {
  return {
    $switch: {
      branches: [
        { case: { $in: ["$status", ["approved", "selected", "joined"]] }, then: "approved" },
        { case: { $eq: ["$status", "rejected"] }, then: "rejected" },
      ],
      default: {
        $cond: [
          { $eq: ["$status", "withdrawn"] },
          "other",
          "pending",
        ],
      },
    },
  };
}

function enquiryStatusExpression() {
  return {
    $switch: {
      branches: [
        { case: { $eq: ["$status", "approved"] }, then: "approved" },
        { case: { $eq: ["$status", "rejected"] }, then: "rejected" },
        { case: { $eq: ["$status", "resolved"] }, then: "other" },
      ],
      default: "pending",
    },
  };
}

function statusBadge(status: string) {
  const classes =
    status === "approved"
      ? "border-green-200 bg-green-50 text-green-800"
      : status === "rejected"
        ? "border-red-200 bg-red-50 text-red-800"
        : status === "pending"
          ? "border-amber-200 bg-amber-50 text-amber-800"
          : "border-slate-200 bg-slate-50 text-slate-700";
  return <Badge className={classes}>{status.replaceAll("_", " ")}</Badge>;
}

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

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireAdmin("applications", "view");
  const query = await searchParams;
  const canViewEnquiries = can(session.user.role, "enquiries", "view");
  const type = allowedTypes.includes(query.type as (typeof allowedTypes)[number])
    ? query.type!
    : "all";
  const visibleType = type === "enquiry" && !canViewEnquiries ? "job" : type;
  const status = allowedStatuses.includes(query.status as (typeof allowedStatuses)[number])
    ? query.status!
    : "";
  const sort = allowedSorts.includes(query.sort as (typeof allowedSorts)[number])
    ? query.sort!
    : "createdAt";
  const dir: 1 | -1 = query.dir === "asc" ? 1 : -1;
  const page = Math.max(1, Number.parseInt(query.page || "1", 10) || 1);
  const q = (query.q || "").trim().slice(0, 100);
  const from = dateBound(query.from);
  const to = dateBound(query.to, true);
  const range: Record<string, Date> = {};
  if (from) range.$gte = from;
  if (to) range.$lte = to;
  const dateFilter = Object.keys(range).length ? { createdAt: range } : {};
  const baseJobFilter: Record<string, unknown> = { ...dateFilter };
  if (visibleType === "enquiry") baseJobFilter._id = { $in: [] };
  if (isObjectId(query.job)) baseJobFilter.job = new mongoose.Types.ObjectId(query.job);
  if (isObjectId(query.candidate)) baseJobFilter.candidate = new mongoose.Types.ObjectId(query.candidate);
  const includeEnquiries = canViewEnquiries && visibleType !== "job";
  const contactFilter: Record<string, unknown> = {
    enquiryKind: "employment",
    ...dateFilter,
  };
  if (visibleType === "job" || isObjectId(query.job) || isObjectId(query.candidate)) {
    contactFilter._id = { $in: [] };
  }

  const pipeline: PipelineStage[] = [
    { $match: baseJobFilter },
    {
      $lookup: {
        from: Candidate.collection.name,
        localField: "candidate",
        foreignField: "_id",
        as: "person",
      },
    },
    { $unwind: { path: "$person", preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: Job.collection.name,
        localField: "job",
        foreignField: "_id",
        as: "vacancy",
      },
    },
    { $unwind: { path: "$vacancy", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        sourceId: { $toString: "$_id" },
        applicationId: {
          $ifNull: [
            "$applicationId",
            { $concat: ["APP-", { $toUpper: { $substrBytes: [{ $toString: "$_id" }, 16, 8] } }] },
          ],
        },
        kind: { $literal: "job" },
        applicantName: { $ifNull: ["$person.fullName", ""] },
        mobile: { $ifNull: ["$person.mobile", ""] },
        email: { $ifNull: ["$person.email", ""] },
        applicationType: { $literal: "Vacancy application" },
        vacancyTitle: { $ifNull: ["$vacancy.title.en", { $ifNull: ["$vacancy.title.hi", ""] }] },
        status: applicationStatusExpression(),
        statusCategory: applicationStatusExpression(),
        rawStatus: "$status",
        rejectionReason: { $ifNull: ["$rejectionReason", ""] },
        createdAt: 1,
      },
    },
  ];

  if (includeEnquiries) {
    pipeline.push({
      $unionWith: {
        coll: ContactEnquiry.collection.name,
        pipeline: [
          { $match: contactFilter },
          {
            $project: {
              sourceId: { $toString: "$_id" },
              applicationId: {
                $ifNull: [
                  "$applicationId",
                  { $concat: ["APP-", { $toUpper: { $substrBytes: [{ $toString: "$_id" }, 16, 8] } }] },
                ],
              },
              kind: { $literal: "enquiry" },
              applicantName: "$name",
              mobile: "$phone",
              email: { $ifNull: ["$email", ""] },
              applicationType: { $literal: "Employment enquiry" },
              vacancyTitle: {
                $concat: [
                  { $ifNull: ["$preferredWork", "Employment enquiry"] },
                  " / ",
                  { $ifNull: ["$interestedCountry", ""] },
                ],
              },
              status: enquiryStatusExpression(),
              statusCategory: enquiryStatusExpression(),
              rawStatus: "$status",
              rejectionReason: { $ifNull: ["$rejectionReason", ""] },
              createdAt: 1,
            },
          },
        ],
      },
    });
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    pipeline.push({
      $match: {
        $or: [
          { applicantName: regex },
          { mobile: regex },
          { email: regex },
          { applicationId: regex },
          { vacancyTitle: regex },
        ],
      },
    });
  }

  const statusFilter = status ? [{ $match: { statusCategory: status } }] : [];
  const sortField = sort === "applicantName" ? "applicantName" : sort === "status" ? "status" : "createdAt";
  const [result] = await JobApplication.aggregate([
    ...pipeline,
    {
      $facet: {
        data: [
          ...statusFilter,
          { $sort: { [sortField]: dir, sourceId: dir } },
          { $skip: (page - 1) * pageSize },
          { $limit: pageSize },
        ],
        filtered: [...statusFilter, { $count: "total" }],
        stats: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              pending: { $sum: { $cond: [{ $eq: ["$statusCategory", "pending"] }, 1, 0] } },
              approved: { $sum: { $cond: [{ $eq: ["$statusCategory", "approved"] }, 1, 0] } },
              rejected: { $sum: { $cond: [{ $eq: ["$statusCategory", "rejected"] }, 1, 0] } },
            },
          },
        ],
      },
    },
  ]);
  const rows = result?.data || [];
  const stats = result?.stats?.[0] || { total: 0, pending: 0, approved: 0, rejected: 0 };
  const total = result?.filtered?.[0]?.total || 0;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const start = pages > 1 && page > pages ? pages : page;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        description="Review job applications and employment enquiries, inspect submitted details, and record decisions."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total Applications", stats.total],
          ["Pending", stats.pending],
          ["Approved", stats.approved],
          ["Rejected", stats.rejected],
        ].map(([label, count]) => (
          <Card key={String(label)}>
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{count}</p></CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Search and filters</CardTitle></CardHeader>
        <CardContent>
          <form method="get" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_150px_180px_150px_150px_160px_100px_auto]">
            <input name="q" defaultValue={q} placeholder="Applicant, mobile, email, ID or vacancy" aria-label="Search applications" className="h-10 min-w-0 rounded-xl border border-input bg-white px-3 text-sm" />
            <select name="status" defaultValue={status} aria-label="Filter by status" className="h-10 rounded-xl border border-input bg-white px-3 text-sm">
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <select name="type" defaultValue={visibleType} aria-label="Filter by application type" className="h-10 rounded-xl border border-input bg-white px-3 text-sm">
              <option value="all">All application types</option>
              <option value="job">Vacancy applications</option>
              {canViewEnquiries ? <option value="enquiry">Employment enquiries</option> : null}
            </select>
            <input type="date" name="from" defaultValue={query.from || ""} aria-label="From date" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
            <input type="date" name="to" defaultValue={query.to || ""} aria-label="To date" className="h-10 rounded-xl border border-input bg-white px-3 text-sm" />
            <select name="sort" defaultValue={sort} aria-label="Sort applications" className="h-10 rounded-xl border border-input bg-white px-3 text-sm">
              <option value="createdAt">Submission date</option>
              <option value="applicantName">Applicant name</option>
              <option value="status">Status</option>
            </select>
            <select name="dir" defaultValue={query.dir || "desc"} aria-label="Sort direction" className="h-10 rounded-xl border border-input bg-white px-3 text-sm">
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
            {isObjectId(query.job) ? <input type="hidden" name="job" value={query.job} /> : null}
            {isObjectId(query.candidate) ? <input type="hidden" name="candidate" value={query.candidate} /> : null}
            <Button type="submit">Apply</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{total} application{total === 1 ? "" : "s"}</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Application ID</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Type / Vacancy</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row: {
                  sourceId: string;
                  kind: "job" | "enquiry";
                  applicationId: string;
                  applicantName: string;
                  mobile: string;
                  email: string;
                  applicationType: string;
                  vacancyTitle: string;
                  status: string;
                  createdAt: Date | string;
                }) => (
                  <TableRow key={`${row.kind}-${row.sourceId}`}>
                    <TableCell className="font-mono text-xs">{row.applicationId}</TableCell>
                    <TableCell className="font-medium">{row.applicantName || "—"}</TableCell>
                    <TableCell>{row.mobile || "—"}</TableCell>
                    <TableCell>{row.email || "—"}</TableCell>
                    <TableCell>
                      <span className="block text-xs text-muted-foreground">{row.applicationType}</span>
                      {row.vacancyTitle || "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{dateLabel(row.createdAt)}</TableCell>
                    <TableCell>{statusBadge(row.status)}</TableCell>
                    <TableCell>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/applications/${row.kind}-${row.sourceId}`}>View details</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="py-8 text-center text-muted-foreground">No applications match these filters.</TableCell></TableRow>
                ) : null}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">Page {start} of {pages}</p>
            <div className="flex gap-2">
              {start > 1 ? <Button asChild variant="outline" size="sm"><Link href={pageHref(query, start - 1)}>Previous</Link></Button> : null}
              {start < pages ? <Button asChild variant="outline" size="sm"><Link href={pageHref(query, start + 1)}>Next</Link></Button> : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
