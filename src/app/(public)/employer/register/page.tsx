"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitEmployerRegistration } from "./actions";

export default function EmployerRegisterPage() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="container-site max-w-2xl py-16 text-center">
        <h1 className="text-3xl font-bold">Employer enquiry submitted</h1>
        <p className="mt-3 text-muted-foreground">
          Our team will review your hiring requirements and contact you.
        </p>
        <Button asChild className="mt-6"><Link href="/">Back to home</Link></Button>
      </div>
    );
  }

  return (
    <div className="bg-stone py-12">
      <div className="container-site max-w-3xl">
        <h1 className="text-3xl font-bold">Employer Registration</h1>
        <p className="mt-2 text-muted-foreground">
          Share your hiring requirements. Approved requests can be converted into company profiles and jobs.
        </p>
        <form
          className="mt-8 grid gap-4 rounded-2xl border bg-white p-6 sm:grid-cols-2 sm:p-8"
          action={(fd) => {
            setError(null);
            startTransition(async () => {
              const result = await submitEmployerRegistration(fd);
              if (!result.ok) setError(result.error);
              else setDone(true);
            });
          }}
        >
          {[
            ["companyName", "Company name", true],
            ["industry", "Industry", false],
            ["website", "Website", false],
            ["contactPerson", "HR / Contact person", true],
            ["designation", "Designation", false],
            ["email", "Email", true, "email"],
            ["phone", "Contact number", true],
            ["officeAddress", "Office address", false],
            ["vacancies", "Vacancies", false, "number"],
            ["workLocation", "Work location", false],
            ["salaryRange", "Salary range", false],
          ].map(([name, label, required, type = "text"]) => (
            <div key={String(name)} className="space-y-1.5">
              <Label htmlFor={String(name)}>{label}{required ? " *" : ""}</Label>
              <Input id={String(name)} name={String(name)} type={String(type)} required={Boolean(required)} />
            </div>
          ))}
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="hiringRequirements">Hiring requirements *</Label>
            <Textarea id="hiringRequirements" name="hiringRequirements" required />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="requiredQualifications">Required qualifications</Label>
            <Textarea id="requiredQualifications" name="requiredQualifications" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="additionalRequirements">Additional requirements</Label>
            <Textarea id="additionalRequirements" name="additionalRequirements" />
          </div>
          {error ? <p className="sm:col-span-2 text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="sm:col-span-2" size="lg" disabled={pending}>
            {pending ? "Submitting..." : "Submit employer enquiry"}
          </Button>
        </form>
      </div>
    </div>
  );
}
