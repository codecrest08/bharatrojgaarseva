import Link from "next/link";
import Image from "next/image";
import { CalendarClock, MapPin, IndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyINR } from "@/lib/utils";
import { pickLocalized } from "@/lib/i18n/pick";
import type { Locale } from "@/types";

export function JobCard({
  locale,
  job,
}: {
  locale: Locale;
  job: {
    slug: string;
    title: { en: string; hi: string };
    description?: { en?: string; hi?: string };
    interviewLocation?: string;
    interviewAt?: string | Date;
    salary?: string;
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
  };
}) {
  const location =
    job.interviewLocation ||
    [job.city, job.state, job.country].filter(Boolean).join(", ") ||
    pickLocalized(job.workLocation, locale) ||
    "—";
  const salary =
    job.salary?.trim() ||
    (job.salaryMin || job.salaryMax
      ? `${job.salaryMin ? formatCurrencyINR(job.salaryMin) : "—"}${
          job.salaryMax ? ` – ${formatCurrencyINR(job.salaryMax)}` : ""
        }${job.salaryFrequency ? ` / ${job.salaryFrequency}` : ""}`
      : locale === "hi"
        ? "वेतन पूछताछ पर"
        : "Salary on enquiry");
  const interviewAt = job.interviewAt
    ? new Date(job.interviewAt).toLocaleString(locale === "hi" ? "hi-IN" : "en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      })
    : "";
  const description = pickLocalized(job.description, locale)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
      <div className="mb-4 min-w-0">
        <h3 className="font-hindi text-lg font-semibold leading-snug">
          {pickLocalized(job.title, locale)}
        </h3>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {job.trade ? <Badge variant="saffron">{job.trade}</Badge> : null}
        <Badge variant="green">{job.hiringStatus || "open"}</Badge>
      </div>
      <div className="space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-saffron" />
          {location}
        </p>
        {interviewAt ? (
          <p className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-saffron" />
            {interviewAt}
          </p>
        ) : null}
        <p className="flex items-center gap-2">
          <IndianRupee className="h-4 w-4 text-green" />
          {salary}
        </p>
        {description ? <p className="line-clamp-3 leading-6">{description}</p> : null}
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
