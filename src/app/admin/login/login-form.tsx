"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
        callbackUrl,
      });

      if (!result || !result.ok || result.error) {
        setError(
          result?.error === "CredentialsSignin"
            ? "Invalid email or password. Please try again."
            : "Admin sign-in is temporarily unavailable. Please try again later."
        );
        setLoading(false);
        return;
      }

      if (typeof window !== "undefined") {
        if (rememberMe) {
          localStorage.setItem("brs_admin_remember_email", email.trim().toLowerCase());
        } else {
          localStorage.removeItem("brs_admin_remember_email");
        }
      }

      setLoading(false);
      setPassword("");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Something went wrong. If you tried too many times, wait a minute and retry.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 soft-shadow">
      <div className="mb-8">
        <p className="text-sm font-semibold text-saffron">Bharat Rojgar Seva</p>
        <h2 className="mt-1 text-2xl font-bold text-foreground">Sign in to Admin</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Use your admin email and password to continue.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="pr-10"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <Checkbox
              checked={rememberMe}
              onCheckedChange={(v) => setRememberMe(v === true)}
            />
            Remember me
          </label>
          <Link
            href="/admin/forgot-password"
            className="text-sm font-medium text-saffron hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {error ? (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link href="/" className="text-sm text-muted-foreground hover:text-saffron hover:underline">
          ← Back to website
        </Link>
      </div>
    </div>
  );
}
