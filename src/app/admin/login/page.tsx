import { Suspense } from "react";
import { AdminLoginForm } from "./login-form";

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-saffron via-orange to-green p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.12),transparent_40%)]" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
            Admin Portal
          </p>
          <h1 className="mt-4 max-w-md text-4xl font-bold leading-tight">Bharat Rojgar Seva</h1>
          <p className="mt-4 max-w-sm text-base text-white/90">
            Manage events, jobs, candidates, and content that connect job seekers with employers
            across India.
          </p>
        </div>
        <p className="relative text-sm text-white/75">Secure access for authorized staff only.</p>
      </div>

      <div className="flex items-center justify-center bg-stone px-6 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-sm text-muted-foreground">
              Loading sign-in…
            </div>
          }
        >
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
