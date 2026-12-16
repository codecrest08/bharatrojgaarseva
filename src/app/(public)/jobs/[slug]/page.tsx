import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { formatCurrencyINR, absoluteUrl } from "@/lib/utils";
import { sanitizeHtml } from "@/lib/sanitize";
import { Job } from "@/models";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const job = await Job.findOne({
    slug,
    status: "published",
    hiringStatus: { $ne: "closed" },
    isDeleted: { $ne: true },
  }).lean();
  if (!job) return { title: "Job" };
  return {
    title: job.title.en || job.title.hi,
    description: job.description?.en || job.description?.hi,
  };
}

export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { locale } = await getDictionary();
  await connectDB();
  const job = await Job.findOne({
    slug,
    status: "published",
    hiringStatus: { $ne: "closed" },
    isDeleted: { $ne: true },
  })
    .populate("company")
    .lean();
  if (!job) notFound();

  const location =
    [job.city, job.state, job.country].filter(Boolean).join(", ") ||
    pickLocalized(job.workLocation, locale);
  const company = job.company as { name?: { en: string; hi: string } } | null;
  const descriptionHtml = sanitizeHtml(pickLocalized(job.description, locale));
  const responsibilitiesHtml = sanitizeHtml(pickLocalized(job.responsibilities, locale));
  const facilities = Object.entries(job.facilities || {}).filter(([, value]) => Boolean(value));
  const deadlinePassed = Boolean(job.applicationDeadline && new Date(job.applicationDeadline) < new Date());
  const canApply = job.hiringStatus === "open" && !deadlinePassed;
  const salaryFrequency = String(job.salaryFrequency || "monthly");
  const genderLabels: Record<string, string> = { any: "Any", male: "Male", female: "Female" };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: pickLocalized(job.title, "en"),
    description: sanitizeHtml(pickLocalized(job.description, "en")).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    datePosted: job.createdAt,
    employmentType: job.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: pickLocalized(company?.name, "en"),
    },
    jobLocation: {
      "@type": "Place",
      address: location,
    },
    url: absoluteUrl(`/jobs/${job.slug}`),
  };

  return (
    <div className="bg-stone py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="container-site max-w-4xl">
        <div className="rounded-2xl border bg-white p-6 soft-shadow sm:p-8">
          {job.imageUrl ? (
            <div className="relative mb-6 h-48 overflow-hidden rounded-xl bg-muted sm:h-64">
              <Image
                src={job.imageUrl}
                alt={pickLocalized(job.title, locale)}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {job.deskNumber ? <Badge variant="saffron">Desk {job.deskNumber}</Badge> : null}
            {job.trade ? <Badge variant="saffron">{job.trade}</Badge> : null}
            <Badge variant={job.hiringStatus === "open" ? "green" : "muted"}>{job.hiringStatus}</Badge>
            <Badge variant="muted">{job.employmentType}</Badge>
          </div>
          <h1 className="mt-4 font-hindi text-3xl font-bold">{pickLocalized(job.title, locale)}</h1>
          <p className="mt-2 text-muted-foreground">
            {pickLocalized(company?.name, locale)}
          </p>
          <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <p><strong>{locale === "hi" ? "कार्यस्थल" : "Work location"}:</strong> {location || "—"}</p>
            <p>
              <strong>{locale === "hi" ? "वेतन" : "Salary"}:</strong>{" "}
              {job.salaryMin != null ? formatCurrencyINR(job.salaryMin) : "—"}
              {job.salaryMax != null ? ` – ${formatCurrencyINR(job.salaryMax)}` : ""} ({job.salaryType}, {salaryFrequency})
            </p>
            <p>
              <strong>{locale === "hi" ? "अनुभव" : "Experience"}:</strong>{" "}
              {job.experienceLevel === "fresher"
                ? (locale === "hi" ? "फ्रेशर" : "Fresher")
                : `${job.experienceMin || 0}${job.experienceMax ? `–${job.experienceMax}` : "+"} years`}
            </p>
            <p><strong>{locale === "hi" ? "रिक्तियाँ" : "Vacancies"}:</strong> {job.vacancies || 1}</p>
            {job.ageMin || job.ageMax ? (
              <p><strong>{locale === "hi" ? "आयु सीमा" : "Age limit"}:</strong> {job.ageMin || "—"} – {job.ageMax || "—"}</p>
            ) : null}
            <p><strong>{locale === "hi" ? "लिंग" : "Gender preference"}:</strong> {genderLabels[String(job.genderPreference || "any")] || "Any"}</p>
            {job.workingHours ? <p><strong>{locale === "hi" ? "कार्य समय" : "Duty hours"}:</strong> {job.workingHours}</p> : null}
            {job.applicationDeadline ? (
              <p><strong>{locale === "hi" ? "अंतिम तिथि" : "Application deadline"}:</strong> {new Date(job.applicationDeadline).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN")}</p>
            ) : null}
          </div>
          {descriptionHtml ? (
            <section className="mt-6">
              <h2 className="font-semibold">{locale === "hi" ? "नौकरी का विवरण" : "Job description"}</h2>
              <div className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
            </section>
          ) : null}
          {responsibilitiesHtml ? (
            <section className="mt-6">
              <h2 className="font-semibold">{locale === "hi" ? "कार्य और जिम्मेदारियाँ" : "Responsibilities"}</h2>
              <div className="mt-2 whitespace-pre-wrap text-sm leading-7 text-muted-foreground" dangerouslySetInnerHTML={{ __html: responsibilitiesHtml }} />
            </section>
          ) : null}
          {(job.qualifications || []).length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold">{locale === "hi" ? "योग्यता" : "Qualifications"}</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {job.qualifications?.map((q: string) => <li key={q}>{q}</li>)}
              </ul>
            </div>
          )}
          {facilities.length ? (
            <section className="mt-6">
              <h2 className="font-semibold">{locale === "hi" ? "लाभ और सुविधाएँ" : "Benefits and facilities"}</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {facilities.map(([name, value]) => <li key={name}>{name.replace(/([A-Z])/g, " $1")}: {String(value)}</li>)}
              </ul>
            </section>
          ) : null}
          {(job.documentsRequired || []).length ? (
            <section className="mt-6">
              <h2 className="font-semibold">{locale === "hi" ? "आवश्यक दस्तावेज़" : "Required documents"}</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {job.documentsRequired?.map((document: string) => <li key={document}>{document}</li>)}
              </ul>
            </section>
          ) : null}
          {job.contactPhone || job.contactEmail ? (
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              {job.contactPhone ? <a href={`tel:${String(job.contactPhone).replace(/[^\d+]/g, "")}`} className="font-semibold text-primary hover:underline">{job.contactPhone}</a> : null}
              {job.contactEmail ? <a href={`mailto:${job.contactEmail}`} className="font-semibold text-primary hover:underline">{job.contactEmail}</a> : null}
            </div>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            {canApply ? (
              <Button asChild size="lg"><Link href={`/register?job=${job.slug}`}>{locale === "hi" ? "आवेदन करें" : "Apply Now"}</Link></Button>
            ) : (
              <Button size="lg" disabled>{deadlinePassed ? (locale === "hi" ? "आवेदन की अंतिम तिथि समाप्त" : "Application deadline passed") : (locale === "hi" ? "आवेदन बंद हैं" : "Applications are not open")}</Button>
            )}
            <Button asChild variant="outline" size="lg"><Link href="/jobs">{locale === "hi" ? "सभी नौकरियाँ" : "All jobs"}</Link></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
