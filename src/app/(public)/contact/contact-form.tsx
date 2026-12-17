"use client";

import { useState, type FormEvent, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContactEnquiry } from "./actions";

export function ContactForm() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [submissionKey, setSubmissionKey] = useState("");

  if (done) {
    return <p className="rounded-xl bg-green/10 p-4 text-green-dark">Thank you. We received your enquiry.</p>;
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setFieldErrors({});
        const formData = new FormData(event.currentTarget);
        const key = submissionKey || crypto.randomUUID();
        setSubmissionKey(key);
        formData.set("submissionKey", key);
        startTransition(async () => {
          try {
            const result = await submitContactEnquiry(formData);
            if (!result.ok) {
              setError(result.error);
              setFieldErrors(result.fieldErrors || {});
            } else {
              setDone(true);
              setSubmissionKey(crypto.randomUUID());
            }
          } catch {
            setError("We could not submit your enquiry. Your entries are still here; please try again.");
          }
        });
      }}
    >
      <input type="hidden" name="submissionKey" value={submissionKey} />
      <div className="space-y-1.5">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" name="name" required aria-invalid={Boolean(fieldErrors.name)} />
        {fieldErrors.name ? <p className="text-sm text-destructive" role="alert">{fieldErrors.name}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" aria-invalid={Boolean(fieldErrors.email)} />
          {fieldErrors.email ? <p className="text-sm text-destructive" role="alert">{fieldErrors.email}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" name="subject" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="message">Message *</Label>
        <Textarea id="message" name="message" required aria-invalid={Boolean(fieldErrors.message)} />
        {fieldErrors.message ? <p className="text-sm text-destructive" role="alert">{fieldErrors.message}</p> : null}
      </div>
      <input type="hidden" name="type" value="general" />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Sending..." : "Send enquiry"}</Button>
    </form>
  );
}
