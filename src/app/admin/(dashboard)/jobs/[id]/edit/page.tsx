import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getDocument } from "@/lib/admin/query";
import { documentToFormValues, isObjectId } from "@/lib/admin/resource-utils";
import { getResource } from "@/lib/admin/resources";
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
  const document = await getDocument(config, id);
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
        description="Update the vacancy details. Changes to a published vacancy appear on the website."
      />
      <ResourceForm
        config={config}
        id={id}
        values={values}
        refOptions={{}}
        canEdit={can(session.user.role, "jobs", "edit")}
        canUseMediaLibrary={can(session.user.role, "media_library", "view")}
      />
    </div>
  );
}
