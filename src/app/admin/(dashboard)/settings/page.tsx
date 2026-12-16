import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { connectDB } from "@/lib/db/mongoose";
import { SiteSettings } from "@/models";
import { repairLegacyHindiSettings } from "@/services/settings";
import { updateSiteSettings } from "@/app/admin/(dashboard)/actions/crud";
import { isSmtpConfigured } from "@/lib/env";
import { PageHeader } from "@/components/admin/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TextField, LocalizedPair } from "@/components/admin/form-fields";

export default async function SettingsPage() {
  await requireAdmin("settings", "view");
  let settings: Awaited<ReturnType<typeof SiteSettings.findOne>> | null = null;
  try {
    await connectDB();
    settings = await SiteSettings.findOne();
    if (settings) settings = await repairLegacyHindiSettings(settings);
  } catch {
    settings = null;
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Organization details and platform configuration."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Storage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Choose Cloudinary or Firebase as the active media provider.
            </p>
            <Button asChild variant="outline">
              <Link href="/admin/settings/storage">Manage storage</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Email</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              SMTP status: {isSmtpConfigured() ? "Configured" : "Not configured"}
            </p>
            <Button asChild variant="outline">
              <Link href="/admin/settings/email">Email settings</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Site settings</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateSiteSettings} className="space-y-4">
            <LocalizedPair
              base="organizationName"
              label="Organization name"
              defaultEn={settings?.organizationName?.en}
              defaultHi={settings?.organizationName?.hi}
            />
            <TextField
              name="websiteUrl"
              label="Website URL"
              defaultValue={settings?.websiteUrl}
            />
            <LocalizedPair
              base="description"
              label="Description"
              defaultEn={settings?.description?.en}
              defaultHi={settings?.description?.hi}
              textarea
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                name="contactEmail"
                label="Contact email"
                type="email"
                defaultValue={settings?.contact?.email}
              />
              <TextField
                name="whatsappNumber"
                label="WhatsApp number"
                defaultValue={settings?.contact?.whatsappNumber}
              />
            </div>
            <TextField
              name="phones"
              label="Phones (comma separated)"
              defaultValue={(settings?.contact?.phones || []).join(", ")}
            />
            <LocalizedPair
              base="address"
              label="Address"
              defaultEn={settings?.contact?.address?.en}
              defaultHi={settings?.contact?.address?.hi}
              textarea
            />
            <Button type="submit">Save settings</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
