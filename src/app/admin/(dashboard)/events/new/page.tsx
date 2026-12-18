import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/admin/auth";
import { defaultFormValues } from "@/lib/admin/resource-utils";
import { getResource } from "@/lib/admin/resources";
import { can } from "@/lib/permissions/roles";

export default async function NewEventPage() {
  const session = await requireAdmin("events", "create");
  const config = getResource("events");
  if (!config) notFound();

  return (
    <div>
      <PageHeader
        title="Create new event"
        description="Add the event schedule, venue, and banner, then save it as a draft or publish it."
      />
      <ResourceForm
        config={config}
        id={null}
        values={defaultFormValues(config)}
        refOptions={{}}
        canEdit={can(session.user.role, "events", "create")}
        canPublish={can(session.user.role, "events", "publish")}
        canUseMediaLibrary={can(session.user.role, "media_library", "view")}
      />
    </div>
  );
}
