import Link from "next/link";
import Image from "next/image";
import { MapPin, IndianRupee, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyINR } from "@/lib/utils";
import { pickLocalized } from "@/lib/i18n/locale";
import type { Locale } from "@/types";

export function JobCard({
  locale,
  job,
}: {
  locale: Locale;
  job: {
    slug: string;
    title: { en: string; hi: string };
    workLocation?: { en: string; hi: string };
    salaryMin?: number;
    salaryMax?: number;
    qualifications?: string[];
    imageUrl?: string;
    country?: string;
    state?: string;
    city?: string;
    trade?: string;
    employmentType?: string;
    hiringStatus?: string;
    deskNumber?: string;
    experienceMin?: number;
    experienceMax?: number;
    experienceLevel?: string;
    salaryFrequency?: string;
    applicationDeadline?: string | Date;
    company?: { name?: { en: string; hi: string }; logoUrl?: string };
  };
}) {
  const location =
    [job.city, job.state, job.country].filter(Boolean).join(", ") ||
    pickLocalized(job.workLocation, locale) ||
    "—";
  const salary =
    job.salaryMin || job.salaryMax
      ? `${job.salaryMin ? formatCurrencyINR(job.salaryMin) : "—"}${
          job.salaryMax ? ` – ${formatCurrencyINR(job.salaryMax)}` : ""
        }${job.salaryFrequency ? ` / ${job.salaryFrequency}` : ""}`
      : locale === "hi"
        ? "वेतन पूछताछ पर"
        : "Salary on enquiry";
  const experience =
    job.experienceLevel === "fresher" || (!job.experienceLevel && !job.experienceMin)
      ? locale === "hi"
        ? "फ्रेशर"
        : "Fresher"
      : `${job.experienceMin || 0}${job.experienceMax ? `–${job.experienceMax}` : "+"} ${
          locale === "hi" ? "वर्ष अनुभव" : "years experience"
        }`;
  const canApply = job.hiringStatus !== "closed";

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-white p-5 soft-shadow">
      {job.imageUrl ? (
        <div className="relative -mx-5 -mt-5 mb-4 h-40 overflow-hidden rounded-t-xl bg-muted">
          <Image
            src={job.imageUrl}
            alt={pickLocalized(job.title, locale)}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      ) : null}
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border bg-muted">
          {job.company?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={job.company.logoUrl} alt="" className="h-10 w-10 object-contain" />
          ) : (
            <span className="text-xs font-bold text-saffron">CO</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-muted-foreground">
            {pickLocalized(job.company?.name, locale) || "Company"}
          </p>
          <h3 className="font-hindi text-lg font-semibold leading-snug">
            {pickLocalized(job.title, locale)}
          </h3>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {job.deskNumber ? <Badge variant="saffron">Desk {job.deskNumber}</Badge> : null}
        {job.trade ? <Badge variant="saffron">{job.trade}</Badge> : null}
        <Badge variant="muted">{job.employmentType || "full_time"}</Badge>
        <Badge variant="green">{job.hiringStatus || "open"}</Badge>
      </div>
      <div className="space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-saffron" />
          {location}
        </p>
        <p className="flex items-center gap-2">
          <IndianRupee className="h-4 w-4 text-green" />
          {salary}
        </p>
        <p className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-blue" />
          {(job.qualifications || []).slice(0, 2).join(", ") ||
            (locale === "hi" ? "योग्यता देखें" : "See qualifications")}
        </p>
        <p className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-blue" />
          {experience}
        </p>
      </div>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Button asChild size="sm" className="flex-1">
          <Link href={`/jobs/${job.slug}`}>{locale === "hi" ? "विवरण" : "View Details"}</Link>
        </Button>
        {canApply ? (
          <Button asChild size="sm" variant="outline" className="flex-1">
            <Link href={`/register?job=${job.slug}`}>{locale === "hi" ? "आवेदन" : "Apply Now"}</Link>
          </Button>
        ) : (
          <Button size="sm" variant="outline" className="flex-1" disabled>
            {locale === "hi" ? "आवेदन बंद" : "Closed"}
          </Button>
        )}
      </div>
    </article>
  );
}
