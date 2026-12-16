import { requireAdmin } from "@/lib/admin/auth";
import { connectDB } from "@/lib/db/mongoose";
import { StorageSettings } from "@/models";
import {
  getStorageStatus,
} from "@/lib/storage/storage-service";
import { setActiveStorageProviderAction } from "@/app/admin/(dashboard)/actions/crud";
import { PageHeader } from "@/components/admin/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { StorageProvider } from "@/types";

export default async function StorageSettingsPage() {
  await requireAdmin("settings", "manage_settings");

  const status = getStorageStatus();
  let active: StorageProvider = "cloudinary";
  try {
    await connectDB();
    const settings = await StorageSettings.findOne().lean();
    if (settings?.activeProvider) {
      active = settings.activeProvider as StorageProvider;
    } else if (process.env.DEFAULT_STORAGE_PROVIDER === "firebase") {
      active = "firebase";
    }
  } catch {
    // keep default
  }

  const setCloudinary = setActiveStorageProviderAction.bind(null, "cloudinary");
  const setFirebase = setActiveStorageProviderAction.bind(null, "firebase");

  return (
    <div>
      <PageHeader
        title="Storage settings"
        description="Configure and switch the active media storage provider."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className={active === "cloudinary" ? "ring-2 ring-saffron" : undefined}>
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Cloudinary</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Primary image/video CDN provider.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant={status.cloudinary.configured ? "green" : "muted"}>
                {status.cloudinary.configured ? "Configured" : "Not configured"}
              </Badge>
              {active === "cloudinary" ? <Badge variant="saffron">Active</Badge> : null}
            </div>
          </CardHeader>
          <CardContent>
            <form action={setCloudinary}>
              <Button
                type="submit"
                disabled={!status.cloudinary.configured || active === "cloudinary"}
              >
                Set Active
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className={active === "firebase" ? "ring-2 ring-saffron" : undefined}>
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <CardTitle>Firebase Storage</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Alternate provider for private and public assets.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant={status.firebase.configured ? "green" : "muted"}>
                {status.firebase.configured ? "Configured" : "Not configured"}
              </Badge>
              {active === "firebase" ? <Badge variant="saffron">Active</Badge> : null}
            </div>
          </CardHeader>
          <CardContent>
            <form action={setFirebase}>
              <Button
                type="submit"
                disabled={!status.firebase.configured || active === "firebase"}
              >
                Set Active
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
