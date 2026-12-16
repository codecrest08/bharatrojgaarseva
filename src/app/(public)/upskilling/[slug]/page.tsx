import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { TrainingProgram } from "@/models";

export default async function UpskillingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale } = await getDictionary();
  await connectDB().catch(() => null);
  const program = await TrainingProgram.findOne({
    slug,
    status: "published",
    isDeleted: { $ne: true },
  })
    .lean()
    .catch(() => null);
  if (!program) notFound();

  return (
    <div className="bg-stone py-12">
      <div className="container-site max-w-3xl rounded-2xl border bg-white p-6 soft-shadow sm:p-8">
        <h1 className="text-3xl font-bold">{pickLocalized(program.title, locale)}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {program.duration}
          {program.partnerName ? ` · ${program.partnerName}` : ""}
        </p>
        <p className="mt-6 whitespace-pre-wrap text-muted-foreground">
          {pickLocalized(program.description, locale)}
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          {pickLocalized(program.eligibility, locale)}
        </p>
        {program.registrationUrl ? (
          <Button asChild className="mt-8">
            <a href={program.registrationUrl} target="_blank" rel="noopener noreferrer">
              {locale === "hi" ? "पंजीकरण / पूछताछ" : "Register / Enquire"}
            </a>
          </Button>
        ) : (
          <Button asChild className="mt-8">
            <a href="/contact">{locale === "hi" ? "पूछताछ करें" : "Enquire"}</a>
          </Button>
        )}
      </div>
    </div>
  );
}
