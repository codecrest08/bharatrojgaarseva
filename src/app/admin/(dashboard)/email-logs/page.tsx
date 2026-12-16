import { requireAdmin } from "@/lib/admin/auth";
import { can } from "@/lib/permissions/roles";
import { connectDB } from "@/lib/db/mongoose";
import { EmailLog } from "@/models";
import { RetryEmailButton } from "@/components/admin/retry-email-button";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/admin/display";

type EmailLogRow = {
  _id: unknown;
  recipient: string;
  subject: string;
  emailType: string;
  status: string;
  error?: string;
  attempts?: number;
  createdAt: Date | string;
};

export default async function Page() {
  const admin = await requireAdmin("email_logs", "view");
  const canRetry = can(admin.user.role, "email_logs", "edit");
  let items: EmailLogRow[] = [];
  try {
    await connectDB();
    items = await EmailLog.find().sort({ createdAt: -1 }).limit(50).lean();
  } catch {
    items = [];
  }

  return (
    <div>
      <PageHeader title="Email logs" description="Outbound email delivery history." />
      <Card>
        <CardHeader>
          <CardTitle>Email logs</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <EmptyState />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Delivery error</TableHead>
                  <TableHead>Attempts</TableHead>
                  {canRetry ? <TableHead>Action</TableHead> : null}
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={String(item._id)}>

                    <TableCell className="font-medium">{item.recipient}</TableCell>
                    <TableCell>{item.subject}</TableCell>
                    <TableCell>{item.emailType}</TableCell>
                    <TableCell><StatusBadge status={item.status} /></TableCell>
                    <TableCell className="max-w-[260px] whitespace-normal text-xs text-destructive">{item.status === "failed" ? item.error : "—"}</TableCell>
                    <TableCell>{item.attempts || 0}</TableCell>
                    {canRetry ? (
                      <TableCell>{item.status === "failed" ? <RetryEmailButton id={String(item._id)} /> : "—"}</TableCell>
                    ) : null}
                    <TableCell>{formatDate(item.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
