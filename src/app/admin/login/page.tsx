import { Suspense } from "react";
import Image from "next/image";
import { AdminLoginForm } from "./login-form";

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-saffron via-orange to-green p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Image
          src="/admin-yogi-modi.jpg"
          alt=""
          fill
          preload
          sizes="50vw"
          className="object-contain object-[center_65%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-saffron/60 via-orange/40 to-green/70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.12),transparent_40%)]"
        />
        <div className="relative z-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
            Admin Portal
          </p>
          <h1 className="mt-4 max-w-md text-4xl font-bold leading-tight">Bharat Rojgar Seva</h1>
          <p className="mt-4 max-w-sm text-base text-white/90">
            Manage events, jobs, candidates, and content that connect job seekers with employers
            across India.
          </p>
        </div>
        <div className="relative z-10 space-y-1">
          <p className="text-sm text-white/75">Secure access for authorized staff only.</p>
          <p className="text-xs text-white/75">
            Photo:{" "}
            <a
              href="https://www.flickr.com/photos/152975694@N02/36233606922/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              BMN Network / Flickr
            </a>{" "}
            (cropped),{" "}
            <a
              href="https://creativecommons.org/licenses/by/2.0/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              CC BY 2.0
            </a>
            .
          </p>
        </div>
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
