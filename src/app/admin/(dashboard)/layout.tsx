import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminHeader } from "@/components/admin/admin-header";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone" role="status">
          Loading admin panel…
        </div>
      }
    >
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await io();
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/admin/login");
  }
  if (session.user.needsPasswordChange) {
    redirect("/admin/initial-password");
  }

  return (
    <div className="admin-panel flex min-h-screen bg-gradient-to-br from-slate-50 via-orange-50/30 to-indigo-50/40 text-slate-800">
      <AdminSidebar role={session.user.role} />
      <div className="flex min-w-0 flex-1 flex-col lg:pl-0">
        <AdminHeader name={session.user.name} role={session.user.role} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
