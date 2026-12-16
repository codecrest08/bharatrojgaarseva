"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 soft-shadow">
        <p className="text-sm font-semibold text-saffron">Bharat Rojgar Seva</p>
        <h1 className="mt-1 text-2xl font-bold">Forgot password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your admin email. A password reset link will be sent when SMTP is configured.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-green/20 bg-green/5 px-4 py-3 text-sm text-green-dark">
            If an account exists for <strong>{email}</strong>, a reset email will be sent once SMTP
            is configured on the server.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Admin email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
              />
            </div>
            <Button type="submit" className="w-full">
              Send reset link
            </Button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link href="/admin/login" className="text-sm text-muted-foreground hover:text-saffron hover:underline">
            ← Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
