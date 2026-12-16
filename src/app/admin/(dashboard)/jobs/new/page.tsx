import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/admin/auth";
import { loadRefOptions } from "@/lib/admin/query";
import { defaultFormValues } from "@/lib/admin/resource-utils";
import { getResource, resources } from "@/lib/admin/resources";
import { can } from "@/lib/permissions/roles";

export default async function NewVacancyPage() {
  const session = await requireAdmin("jobs", "create");
  const config = getResource("jobs");
  if (!config) notFound();

  const companies = await loadRefOptions("companies", resources);
  return (
    <div>
      <PageHeader
        title="Add vacancy"
        description="Create a draft first, or publish it immediately. Only published, open vacancies appear on the public jobs page."
      />
      {companies.length === 0 ? (
        <p className="mb-5 rounded-xl border border-saffron/30 bg-saffron-light px-4 py-3 text-sm">
          Add a company in <Link className="font-semibold underline" href="/admin/companies">Company management</Link> before creating a vacancy.
        </p>
      ) : null}
      <ResourceForm
        config={config}
        id={null}
        values={defaultFormValues(config)}
        refOptions={{ companies }}
        canEdit={can(session.user.role, "jobs", "create")}
      />
    </div>
  );
}
