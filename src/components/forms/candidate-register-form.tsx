"use client";

import { useState, type FormEvent, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitCandidateRegistration } from "@/app/(public)/register/actions";
import type { Locale } from "@/types";

export function CandidateRegisterForm({
  locale,
  events,
  jobSlug,
  eventsUnavailable = false,
}: {
  locale: Locale;
  events: { _id: string; title: string }[];
  jobSlug: string;
  eventsUnavailable?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submissionKey, setSubmissionKey] = useState("");
  const [success, setSuccess] = useState<{
    registrationId: string;
    name: string;
    applied?: string;
    applicationId?: string;
  } | null>(null);

  if (success) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green/10 text-2xl font-bold text-green">
          ✓
        </div>
        <h2 className="text-2xl font-bold">
          {locale === "hi" ? "पंजीकरण सफल" : "Registration successful"}
        </h2>
        <p className="text-muted-foreground">
          {locale === "hi" ? "नमस्ते" : "Hello"} {success.name}
        </p>
        <p className="rounded-xl bg-cream px-4 py-3 font-mono text-lg font-semibold">
          {success.registrationId}
        </p>
        <p className="text-sm text-muted-foreground">
          {locale === "hi"
            ? "कृपया इस पंजीकरण आईडी को सुरक्षित रखें।"
            : "Please save this registration ID for your records."}
        </p>
        {success.applied ? (
          <p className="rounded-xl bg-green/10 px-4 py-3 text-sm text-green-dark">
            Application submitted for <strong>{success.applied}</strong>
            {success.applicationId ? <> · Application ID <span className="font-mono">{success.applicationId}</span></> : null}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild><Link href="/jobs">{locale === "hi" ? "नौकरियाँ देखें" : "Explore Jobs"}</Link></Button>
          <Button asChild variant="outline"><Link href="/">{locale === "hi" ? "होम" : "Home"}</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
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
            const result = await submitCandidateRegistration(formData);
            if (!result.ok) {
              setError(result.error);
              setFieldErrors(result.fieldErrors || {});
              return;
            }
            setSuccess({
              registrationId: result.registrationId,
              name: result.name,
              applied: result.applied,
              applicationId: result.applicationId,
            });
            setSubmissionKey(crypto.randomUUID());
          } catch {
            setError("Registration failed. Your entries are still here; please try again.");
          }
        });
      }}
    >
      <input type="hidden" name="submissionKey" value={submissionKey} />
      {jobSlug ? <input type="hidden" name="jobSlug" value={jobSlug} /> : null}
      {[
        ["fullName", locale === "hi" ? "पूरा नाम" : "Full name", true],
        ["mobile", locale === "hi" ? "मोबाइल" : "Mobile", true],
        ["whatsapp", locale === "hi" ? "व्हाट्सएप" : "WhatsApp", false],
        ["email", locale === "hi" ? "ईमेल (वैकल्पिक)" : "Email (optional)", false],
        ["dateOfBirth", locale === "hi" ? "जन्म तिथि" : "Date of birth", false, "date"],
        ["state", locale === "hi" ? "राज्य" : "State", true],
        ["district", locale === "hi" ? "जिला" : "District", false],
        ["city", locale === "hi" ? "शहर" : "City", true],
        ["currentLocation", locale === "hi" ? "वर्तमान स्थान" : "Current location", false],
        ["highestQualification", locale === "hi" ? "उच्चतम योग्यता" : "Highest qualification", true],
        ["specialization", locale === "hi" ? "विशेषज्ञता" : "Specialization", false],
        ["preferredJobRole", locale === "hi" ? "पसंदीदा भूमिका" : "Preferred job role", false],
        ["preferredJobLocation", locale === "hi" ? "पसंदीदा स्थान" : "Preferred location", false],
        ["expectedSalary", locale === "hi" ? "अपेक्षित वेतन" : "Expected salary", false, "number"],
        ["workExperienceYears", locale === "hi" ? "अनुभव (वर्ष)" : "Experience (years)", false, "number"],
      ].map(([name, label, required, type = "text"]) => (
        <div key={String(name)} className="space-y-1.5">
          <Label htmlFor={String(name)}>
            {label}
            {required ? " *" : ""}
          </Label>
          <Input id={String(name)} name={String(name)} type={String(type)} required={Boolean(required)} />
          {fieldErrors[String(name)] ? (
            <p className="text-sm text-destructive" role="alert">{fieldErrors[String(name)]}</p>
          ) : null}
        </div>
      ))}

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="skills">{locale === "hi" ? "कौशल (कॉमा से अलग)" : "Skills (comma separated)"}</Label>
        <Textarea id="skills" name="skills" rows={3} />
        {fieldErrors.skills ? <p className="text-sm text-destructive" role="alert">{fieldErrors.skills}</p> : null}
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="selectedEvent">{locale === "hi" ? "रोजगार कार्यक्रम" : "Employment event"}</Label>
        <select
          id="selectedEvent"
          name="selectedEvent"
          className="flex h-10 w-full rounded-xl border border-input bg-white px-3 text-sm"
          defaultValue=""
        >
          <option value="">
            {eventsUnavailable
              ? locale === "hi"
                ? "कार्यक्रम विकल्प अनुपलब्ध"
                : "Event options unavailable"
              : events.length
                ? locale === "hi"
                  ? "चयन करें"
                  : "Select"
                : locale === "hi"
                  ? "कोई खुला कार्यक्रम नहीं"
                  : "No open events available"}
          </option>
          {events.map((event) => (
            <option key={event._id} value={event._id}>
              {event.title}
            </option>
          ))}
        </select>
        {fieldErrors.selectedEvent ? <p className="text-sm text-destructive" role="alert">{fieldErrors.selectedEvent}</p> : null}
      </div>

      <label className="flex items-center gap-2 sm:col-span-2 text-sm">
        <input type="checkbox" name="willingToRelocate" className="h-4 w-4 rounded border" />
        {locale === "hi" ? "स्थानांतरण के लिए तैयार" : "Willing to relocate"}
      </label>

      <label className="flex items-start gap-2 sm:col-span-2 text-sm">
        <input type="checkbox" name="consentAccepted" required className="mt-0.5 h-4 w-4 rounded border" />
        <span>
          {locale === "hi"
            ? "मैं गोपनीयता नीति से सहमत हूँ और संपर्क के लिए सहमति देता/देती हूँ।"
            : "I agree to the privacy policy and consent to be contacted."}{" "}
          <Link href="/privacy-policy" className="text-saffron underline">
            Privacy Policy
          </Link>
        </span>
      </label>
      {fieldErrors.consentAccepted ? <p className="sm:col-span-2 text-sm text-destructive" role="alert">{fieldErrors.consentAccepted}</p> : null}

      {error ? <p className="sm:col-span-2 text-sm text-destructive">{error}</p> : null}

      <Button type="submit" className="sm:col-span-2" size="lg" disabled={pending}>
        {pending
          ? locale === "hi"
            ? "जमा हो रहा है..."
            : "Submitting..."
          : locale === "hi"
            ? "पंजीकरण जमा करें"
            : "Submit registration"}
      </Button>
    </form>
  );
}
