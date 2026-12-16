import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/auth";

export default async function ChangePasswordPage() {
  await requireAdmin();

  return (
    <div>
      <PageHeader title="Change password" description="Update your admin sign-in password. You will need to sign in again afterward." />
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Admin account security</CardTitle></CardHeader>
        <CardContent><ChangePasswordForm /></CardContent>
      </Card>
    </div>
  );
}
