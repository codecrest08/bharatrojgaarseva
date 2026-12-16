import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { Event } from "@/models";

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { locale } = await getDictionary();
  await connectDB().catch(() => null);
  const event = await Event.findOne({ slug, isDeleted: { $ne: true } }).lean().catch(() => null);
  if (!event) notFound();

  return (
    <div className="bg-stone py-12">
      <div className="container-site max-w-4xl rounded-2xl border bg-white p-6 soft-shadow sm:p-8">
        <h1 className="font-hindi text-3xl font-bold">{pickLocalized(event.title, locale)}</h1>
        <p className="mt-2 text-muted-foreground">{format(new Date(event.startsAt), "EEEE, dd MMMM yyyy · hh:mm a")}</p>
        <p className="mt-4 whitespace-pre-wrap text-muted-foreground">{pickLocalized(event.description, locale)}</p>
        <p className="mt-4 text-sm">
          {pickLocalized(event.venue?.address, locale) ||
            [event.venue?.city, event.venue?.state].filter(Boolean).join(", ")}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild><Link href="/mahotsav-full-details">{locale === "hi" ? "पूर्ण विवरण" : "Full details"}</Link></Button>
          <Button asChild variant="outline"><Link href="/register">{locale === "hi" ? "पंजीकरण" : "Register"}</Link></Button>
        </div>
      </div>
    </div>
  );
}
