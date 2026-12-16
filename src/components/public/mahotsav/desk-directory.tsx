"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, TableIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrencyINR } from "@/lib/utils";
import { pickLocalized } from "@/lib/i18n/pick";
import type { Locale } from "@/types";

type Job = {
  _id: string;
  slug: string;
  title: { en: string; hi: string };
  description?: { en: string; hi: string };
  workLocation?: { en: string; hi: string };
  salaryMin?: number;
  salaryMax?: number;
  salaryType?: string;
  qualifications?: string[];
  skills?: string[];
  experienceMin?: number;
  experienceMax?: number;
  ageMin?: number;
  ageMax?: number;
  employmentType?: string;
  vacancies?: number;
  deskNumber?: string;
  facilities?: Record<string, string>;
  documentsRequired?: string[];
  company?: { name?: { en: string; hi: string }; logoUrl?: string };
};

type Desk = {
  _id: string;
  deskNumber: string;
  name?: { en: string; hi: string };
  companies?: { name?: { en: string; hi: string }; logoUrl?: string }[];
  jobs?: Job[];
};

export function DeskDirectory({
  locale,
  desks,
  jobs,
}: {
  locale: Locale;
  desks: Desk[];
  jobs: Job[];
}) {
  const [view, setView] = useState<"grid" | "list" | "table">("grid");
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const flatJobs = useMemo(() => {
    if (desks.length && desks.some((d) => (d.jobs || []).length)) {
      return desks.flatMap((desk) =>
        (desk.jobs || []).map((job) => ({
          ...job,
          deskNumber: job.deskNumber || desk.deskNumber,
          company: job.company || desk.companies?.[0],
        }))
      );
    }
    return jobs;
  }, [desks, jobs]);

  const filtered = flatJobs.filter((job) => {
    const hay = [
      pickLocalized(job.title, locale),
      pickLocalized(job.company?.name, locale),
      job.deskNumber,
      pickLocalized(job.workLocation, locale),
      ...(job.qualifications || []),
      job.employmentType,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={
            locale === "hi"
              ? "कंपनी, डेस्क, भूमिका, योग्यता खोजें..."
              : "Search company, desk, role, qualification..."
          }
          className="max-w-md bg-white"
        />
        <div className="flex gap-2">
          {[
            ["grid", LayoutGrid],
            ["list", List],
            ["table", TableIcon],
          ].map(([key, Icon]) => (
            <Button
              key={String(key)}
              type="button"
              size="icon"
              variant={view === key ? "default" : "outline"}
              onClick={() => setView(key as typeof view)}
            >
              <Icon className="h-4 w-4" />
            </Button>
          ))}
        </div>
      </div>

      {!filtered.length ? (
        <p className="rounded-xl border border-dashed bg-white p-8 text-center text-muted-foreground">
          {locale === "hi" ? "कोई डेस्क/नौकरी नहीं मिली" : "No desks/jobs found"}
        </p>
      ) : view === "table" ? (
        <div className="overflow-auto rounded-xl border bg-white">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-muted/60 text-left">
              <tr>
                <th className="p-3">Desk</th>
                <th className="p-3">Company</th>
                <th className="p-3">Role</th>
                <th className="p-3">Location</th>
                <th className="p-3">Salary</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job._id} className="border-t">
                  <td className="p-3">{job.deskNumber || "—"}</td>
                  <td className="p-3">{pickLocalized(job.company?.name, locale)}</td>
                  <td className="p-3">{pickLocalized(job.title, locale)}</td>
                  <td className="p-3">{pickLocalized(job.workLocation, locale)}</td>
                  <td className="p-3">
                    {job.salaryMin ? formatCurrencyINR(job.salaryMin) : "—"}
                    {job.salaryMax ? ` – ${formatCurrencyINR(job.salaryMax)}` : ""}
                  </td>
                  <td className="p-3">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/jobs/${job.slug}`}>Details</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={view === "grid" ? "grid gap-4 md:grid-cols-2" : "space-y-4"}>
          {filtered.map((job) => {
            const open = expanded === job._id;
            return (
              <article key={job._id} className="rounded-xl border bg-white p-5 soft-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-2 flex flex-wrap gap-2">
                      <Badge variant="saffron">Desk {job.deskNumber || "—"}</Badge>
                      <Badge variant="muted">{job.employmentType || "full_time"}</Badge>
                    </div>
                    <h3 className="font-hindi text-lg font-semibold">
                      {pickLocalized(job.title, locale)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {pickLocalized(job.company?.name, locale)}
                    </p>
                  </div>
                  {job.company?.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={job.company.logoUrl} alt="" className="h-12 w-12 object-contain" />
                  ) : null}
                </div>
                <div className="mt-3 grid gap-1 text-sm text-muted-foreground">
                  <p>
                    <strong>{locale === "hi" ? "कार्यस्थल" : "Work location"}:</strong>{" "}
                    {pickLocalized(job.workLocation, locale) || "—"}
                  </p>
                  <p>
                    <strong>{locale === "hi" ? "वेतन" : "Salary"}:</strong>{" "}
                    {job.salaryMin ? formatCurrencyINR(job.salaryMin) : "—"}
                    {job.salaryMax ? ` – ${formatCurrencyINR(job.salaryMax)}` : ""}{" "}
                    {job.salaryType ? `(${job.salaryType})` : ""}
                  </p>
                  <p>
                    <strong>{locale === "hi" ? "योग्यता" : "Qualification"}:</strong>{" "}
                    {(job.qualifications || []).join(", ") || "—"}
                  </p>
                </div>
                {open && (
                  <div className="mt-4 space-y-2 border-t pt-4 text-sm text-muted-foreground">
                    <p>{pickLocalized(job.description, locale)}</p>
                    <p>
                      <strong>{locale === "hi" ? "रिक्तियाँ" : "Vacancies"}:</strong> {job.vacancies || 1}
                    </p>
                    {(job.ageMin || job.ageMax) && (
                      <p>
                        <strong>{locale === "hi" ? "आयु" : "Age"}:</strong>{" "}
                        {job.ageMin || "—"}–{job.ageMax || "—"}
                      </p>
                    )}
                    {job.documentsRequired?.length ? (
                      <p>
                        <strong>{locale === "hi" ? "दस्तावेज़" : "Documents"}:</strong>{" "}
                        {job.documentsRequired.join(", ")}
                      </p>
                    ) : null}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => setExpanded(open ? null : job._id)}>
                    {open ? (locale === "hi" ? "कम देखें" : "Show less") : locale === "hi" ? "विस्तार" : "Expand"}
                  </Button>
                  <Button asChild size="sm">
                    <Link href={`/jobs/${job.slug}`}>{locale === "hi" ? "पूर्ण विवरण" : "Full details"}</Link>
                  </Button>
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/register?job=${job.slug}`}>{locale === "hi" ? "आवेदन" : "Apply"}</Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
