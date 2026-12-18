import { DataTable, type TablePerms } from "@/components/admin/data-table";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/auth";
import { parseListParams, listResource } from "@/lib/admin/query";
import { getResource } from "@/lib/admin/resources";
import { can } from "@/lib/permissions/roles";

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdmin("jobs", "view");
  const config = getResource("jobs");
  if (!config) throw new Error("Vacancy resource is not configured.");

  const params = parseListParams(await searchParams, config);
  const { rows, total } = await listResource(config, params);
  const role = session.user.role;
  const perms: TablePerms = {
    create: can(role, "jobs", "create"),
    edit: can(role, "jobs", "edit"),
    delete: can(role, "jobs", "delete"),
    publish: can(role, "jobs", "publish"),
    export: can(role, "jobs", "export"),
    rowActions: (config.rowActions || [])
      .filter((action) => can(role, "jobs", action.permission))
      .map((action) => action.id),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vacancy management"
        description="View published vacancies, update their details, or remove them from the website."
        actionHref={perms.create ? "/admin/jobs/new" : undefined}
        actionLabel="Add vacancy"
      />
      <DataTable
        config={role === "employer" ? { ...config, extraLinks: [] } : config}
        rows={rows}
        total={total}
        params={params}
        perms={perms}
      />
    </div>
  );
}
