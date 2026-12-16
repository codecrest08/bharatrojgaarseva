import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getDocument, loadRefOptions } from "@/lib/admin/query";
import { documentToFormValues, isObjectId } from "@/lib/admin/resource-utils";
import { getResource, resources } from "@/lib/admin/resources";
import { sanitizeHtml } from "@/lib/sanitize";
import { can } from "@/lib/permissions/roles";

export default async function EditVacancyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin("jobs", "view");
  const { id } = await params;
  if (!isObjectId(id)) notFound();

  const config = getResource("jobs");
  if (!config) notFound();
  const [document, companies] = await Promise.all([
    getDocument(config, id),
    loadRefOptions("companies", resources),
  ]);
  if (!document) notFound();

  const values = documentToFormValues(config, document);
  for (const field of config.groups.flatMap((group) => group.fields)) {
    if (field.type === "richtext") {
      values[field.name] = sanitizeHtml(String(values[field.name] || ""));
    }
  }

  const title = document.title as { en?: string; hi?: string } | undefined;
  return (
    <div>
      <PageHeader
        title={title?.en || title?.hi || "Vacancy"}
        description="Review the public preview and update vacancy information or publication status."
      />
      <ResourceForm
        config={config}
        id={id}
        values={values}
        refOptions={{ companies }}
        canEdit={can(session.user.role, "jobs", "edit")}
      />
    </div>
  );
}
