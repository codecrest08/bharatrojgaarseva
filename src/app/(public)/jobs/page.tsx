import Link from "next/link";
import { JobCard } from "@/components/public/home/job-card";
import { Button } from "@/components/ui/button";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary } from "@/lib/i18n/locale";
import { Job } from "@/models";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale, t } = await getDictionary();
  const { q } = await searchParams;
  let jobs: Awaited<ReturnType<typeof Job.find>> = [];

  try {
    await connectDB();
    const filter: Record<string, unknown> = {
      status: "published",
      isDeleted: { $ne: true },
    };
    if (q) {
      filter.$text = { $search: q };
    }
    jobs = await Job.find(filter).populate("company").sort({ isFeatured: -1, createdAt: -1 }).limit(60).lean();
  } catch {
    jobs = [];
  }

  return (
    <div className="bg-stone py-12">
      <div className="container-site">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{locale === "hi" ? "नौकरियाँ" : "Employment Opportunities"}</h1>
            <p className="mt-2 text-muted-foreground">
              {locale === "hi" ? "प्रकाशित नौकरी अवसर" : "Published job opportunities"}
            </p>
          </div>
          <Button asChild variant="outline"><Link href="/register">{t.nav.register}</Link></Button>
        </div>
        <form className="mb-6">
          <input
            name="q"
            defaultValue={q || ""}
            placeholder={locale === "hi" ? "नौकरी खोजें..." : "Search jobs..."}
            className="h-11 w-full max-w-md rounded-xl border bg-white px-4 text-sm"
          />
        </form>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {jobs.length ? (
            jobs.map((job) => <JobCard key={String(job._id)} locale={locale} job={job as never} />)
          ) : (
            <p className="col-span-full rounded-xl border border-dashed bg-white p-10 text-center text-muted-foreground">
              {t.common.empty}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
