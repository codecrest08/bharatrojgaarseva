import { CalendarDays, CheckCircle2, Clock3, FileEdit } from "lucide-react";
import { DataTable, type TablePerms } from "@/components/admin/data-table";
import { PageHeader } from "@/components/admin/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/admin/auth";
import { parseListParams, listResource } from "@/lib/admin/query";
import { getResource } from "@/lib/admin/resources";
import { connectDB } from "@/lib/db/mongoose";
import { can } from "@/lib/permissions/roles";
import { Event } from "@/models";

export const instant = false;

export default async function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin("events", "view");
  const config = getResource("events");
  if (!config) throw new Error("Events resource is not configured.");

  await connectDB();
  const params = parseListParams(await searchParams, config);
  const now = new Date();
  const [list, totalEvents, publishedEvents, draftEvents, upcomingEvents] = await Promise.all([
    listResource(config, params),
    Event.countDocuments({ isDeleted: { $ne: true } }),
    Event.countDocuments({
      isDeleted: { $ne: true },
      status: { $in: ["published", "upcoming", "ongoing"] },
    }),
    Event.countDocuments({ isDeleted: { $ne: true }, status: "draft" }),
    Event.countDocuments({
      isDeleted: { $ne: true },
      status: { $in: ["published", "upcoming"] },
      startsAt: { $gte: now },
    }),
  ]);
  const role = session.user.role;
  const perms: TablePerms = {
    create: can(role, "events", "create"),
    edit: can(role, "events", "edit"),
    delete: can(role, "events", "delete"),
    publish: can(role, "events", "publish"),
    export: can(role, "events", "export"),
    rowActions: (config.rowActions || [])
      .filter((action) => can(role, "events", action.permission))
      .map((action) => action.id),
  };
  const stats = [
    { title: "Total events", value: totalEvents, icon: CalendarDays, color: "text-slate-700" },
    { title: "Published events", value: publishedEvents, icon: CheckCircle2, color: "text-green-700" },
    { title: "Draft events", value: draftEvents, icon: FileEdit, color: "text-amber-700" },
    { title: "Upcoming events", value: upcomingEvents, icon: Clock3, color: "text-sky-700" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events management"
        description="Create events, manage publication, and keep the public events page up to date."
        actionHref={perms.create ? "/admin/events/new" : undefined}
        actionLabel="Create new event"
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon, color }) => (
          <Card key={title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
              <Icon className={`size-4 ${color}`} aria-hidden="true" />
            </CardHeader>
            <CardContent><p className="text-2xl font-bold">{value}</p></CardContent>
          </Card>
        ))}
      </div>
      <DataTable
        config={role === "employer" ? { ...config, extraLinks: [] } : config}
        rows={list.rows}
        total={list.total}
        params={params}
        perms={perms}
      />
    </div>
  );
}
