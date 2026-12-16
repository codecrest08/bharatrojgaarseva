import { notFound } from "next/navigation";
import { JobCard } from "@/components/public/home/job-card";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { Company, Job } from "@/models";

export default async function CompanyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { locale } = await getDictionary();
  await connectDB().catch(() => null);
  const company = await Company.findOne({ slug, status: "published", isDeleted: { $ne: true } })
    .lean()
    .catch(() => null);
  if (!company) notFound();
  const jobs = await Job.find({
    company: company._id,
    status: "published",
    hiringStatus: "open",
    isDeleted: { $ne: true },
  })
    .populate("company")
    .lean()
    .catch(() => []);

  return (
    <div className="bg-stone py-12">
      <div className="container-site">
        <div className="rounded-2xl border bg-white p-6 soft-shadow sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-muted">
              {company.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={company.logoUrl} alt="" className="h-16 w-16 object-contain" />
              ) : null}
            </div>
            <div>
              <h1 className="text-3xl font-bold">{pickLocalized(company.name, locale)}</h1>
              <p className="text-muted-foreground">{company.industry}</p>
            </div>
          </div>
          <p className="mt-6 whitespace-pre-wrap text-muted-foreground">
            {pickLocalized(company.description, locale)}
          </p>
        </div>
        <h2 className="mb-4 mt-10 text-2xl font-bold">{locale === "hi" ? "उपलब्ध नौकरियाँ" : "Open roles"}</h2>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {(jobs || []).map((job) => (
            <JobCard key={String(job._id)} locale={locale} job={job as never} />
          ))}
        </div>
      </div>
    </div>
  );
}
