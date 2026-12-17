import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function InitialPasswordPage() {
  return (
    <Suspense
      fallback={
        <main
          className="flex min-h-screen items-center justify-center bg-stone"
          role="status"
        >
          Loading account security…
        </main>
      }
    >
      <InitialPasswordContent />
    </Suspense>
  );
}

async function InitialPasswordContent() {
  await io();
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/admin/login");
  }
  if (!session.user.needsPasswordChange) {
    redirect("/admin/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone px-4 py-10">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Set a new admin password</CardTitle>
          <p className="text-sm text-muted-foreground">
            Change the temporary password before continuing to the admin panel.
          </p>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </main>
  );
}
