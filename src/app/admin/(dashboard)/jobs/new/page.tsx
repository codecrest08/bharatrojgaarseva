import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/admin/auth";
import { defaultFormValues } from "@/lib/admin/resource-utils";
import { getResource } from "@/lib/admin/resources";
import { can } from "@/lib/permissions/roles";

export default async function NewVacancyPage() {
  const session = await requireAdmin("jobs", "create");
  const config = getResource("jobs");
  if (!config) notFound();

  return (
    <div>
      <PageHeader
        title="Publish vacancy"
        description="Enter the interview details and publish the vacancy directly to the website."
      />
      <ResourceForm
        config={config}
        id={null}
        values={defaultFormValues(config)}
        refOptions={{}}
        canEdit={can(session.user.role, "jobs", "create") && can(session.user.role, "jobs", "publish")}
        canUseMediaLibrary={can(session.user.role, "media_library", "view")}
      />
    </div>
  );
}
