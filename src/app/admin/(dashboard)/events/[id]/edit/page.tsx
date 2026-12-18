import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getDocument } from "@/lib/admin/query";
import { documentToFormValues, isObjectId } from "@/lib/admin/resource-utils";
import { getResource } from "@/lib/admin/resources";
import { can } from "@/lib/permissions/roles";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin("events", "view");
  const { id } = await params;
  if (!isObjectId(id)) notFound();

  const config = getResource("events");
  if (!config) notFound();
  const document = await getDocument(config, id);
  if (!document) notFound();

  const values = documentToFormValues(config, document);
  values.status = String(document.status || "draft");
  if (!values.bannerUrl && document.cityImageUrl) {
    values.bannerUrl = String(document.cityImageUrl);
  }
  const title = document.title as { en?: string; hi?: string } | undefined;

  return (
    <div>
      <PageHeader
        title={title?.en || title?.hi || "Edit event"}
        description="Update event details. Published changes are reflected on the public website."
      />
      <ResourceForm
        config={config}
        id={id}
        values={values}
        refOptions={{}}
        canEdit={can(session.user.role, "events", "edit")}
        canPublish={can(session.user.role, "events", "publish")}
        canUseMediaLibrary={can(session.user.role, "media_library", "view")}
      />
    </div>
  );
}
