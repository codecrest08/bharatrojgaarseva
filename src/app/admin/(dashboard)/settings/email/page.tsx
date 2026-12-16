import { requireAdmin } from "@/lib/admin/auth";
import { isSmtpConfigured } from "@/lib/env";
import { PageHeader } from "@/components/admin/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function EmailSettingsPage() {
  await requireAdmin("settings", "manage_settings");
  const configured = isSmtpConfigured();

  return (
    <div>
      <PageHeader
        title="Email settings"
        description="SMTP configuration is managed via environment variables."
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>SMTP</CardTitle>
          <Badge variant={configured ? "green" : "muted"}>
            {configured ? "Configured" : "Not configured"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            Set <code className="rounded bg-muted px-1">SMTP_HOST</code>,{" "}
            <code className="rounded bg-muted px-1">SMTP_EMAIL</code>, and{" "}
            <code className="rounded bg-muted px-1">SMTP_PASSWORD</code> in your environment
            to enable outbound email (password reset, notifications).
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Host: {process.env.SMTP_HOST || "—"}</li>
            <li>From email: {process.env.SMTP_FROM_EMAIL || process.env.SMTP_EMAIL || "—"}</li>
            <li>From name: {process.env.SMTP_FROM_NAME || "Bharat Rojgar Seva"}</li>
            <li>Port: {process.env.SMTP_PORT || "—"}</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
