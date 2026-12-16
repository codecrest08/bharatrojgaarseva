import Link from "next/link";
import { format } from "date-fns";
import { MapPin, MessageCircle, Phone, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeskDirectory } from "@/components/public/mahotsav/desk-directory";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { buildWhatsAppUrl, fillTemplate } from "@/lib/whatsapp";
import { EmployerDesk, Event, Job } from "@/models";
import { getSiteSettings } from "@/services/settings";

export const metadata = {
  title: "Mahotsav Full Details",
  description: "Employer desks, job openings, venue, and registration details for Bharat Rojgar Mahotsav.",
};

export default async function MahotsavFullDetailsPage() {
  const { locale } = await getDictionary();

  let event = null;
  let desks: Awaited<ReturnType<typeof EmployerDesk.find>> = [];
  let jobs: Awaited<ReturnType<typeof Job.find>> = [];
  let settings = null;

  try {
    await connectDB();
    settings = await getSiteSettings();
    event =
      (await Event.findOne({
        isFeatured: true,
        isDeleted: { $ne: true },
        status: { $in: ["published", "upcoming", "ongoing"] },
      }).lean()) ||
      (await Event.findOne({
        isDeleted: { $ne: true },
        status: { $in: ["published", "upcoming", "ongoing"] },
      })
        .sort({ startsAt: 1 })
        .lean());

    if (event) {
      desks = await EmployerDesk.find({
        event: event._id,
        isDeleted: { $ne: true },
      })
        .populate("companies")
        .populate("jobs")
        .sort({ deskNumber: 1 })
        .lean();

      jobs = await Job.find({
        event: event._id,
        status: "published",
        isDeleted: { $ne: true },
      })
        .populate("company")
        .lean();
    }
  } catch {
    // empty state
  }

  const whatsappNumber = settings?.contact?.whatsappNumber || "919999999999";
  const eventTitle = event ? pickLocalized(event.title, locale) : "Rojgar Mahotsav";
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    fillTemplate(settings?.whatsappTemplates?.eventRegistration || "Register for {eventName}", {
      eventName: eventTitle,
    })
  );

  if (!event) {
    return (
      <div className="container-site py-16 text-center">
        <h1 className="text-3xl font-bold">
          {locale === "hi" ? "महोत्सव विवरण जल्द उपलब्ध" : "Mahotsav details coming soon"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {locale === "hi"
            ? "जब कोई कार्यक्रम प्रकाशित होगा, यहाँ डेस्क डायरेक्टरी दिखेगी।"
            : "When an event is published, the employer desk directory will appear here."}
        </p>
        <Button asChild className="mt-6"><Link href="/events">View events</Link></Button>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="no-print border-b border-border bg-saffron text-white">
        <div className="container-site py-3 text-sm font-medium">
          {locale === "hi"
            ? "निःशुल्क महोत्सव पंजीकरण खुला है"
            : "Free Mahotsav registration is open"}
        </div>
      </div>

      <section className="border-b border-border bg-cream">
        <div className="container-site grid gap-8 py-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <Badge variant="saffron" className="mb-3">Bharat Rojgar Mahotsav</Badge>
            <h1 className="font-hindi text-3xl font-bold sm:text-4xl">{eventTitle}</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              {pickLocalized(event.description, locale) ||
                (locale === "hi"
                  ? "सभी कंपनियों, इंटरव्यू डेस्क, नौकरी स्थान, वेतन और योग्यता की जानकारी।"
                  : "All companies, interview desks, job locations, salaries, and qualifications.")}
            </p>
            <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl border bg-white p-4">
                <p className="text-xs uppercase text-muted-foreground">{locale === "hi" ? "तारीख" : "Date"}</p>
                <p className="mt-1 font-semibold">{format(new Date(event.startsAt), "EEEE, dd MMMM yyyy")}</p>
              </div>
              <div className="rounded-xl border bg-white p-4">
                <p className="text-xs uppercase text-muted-foreground">{locale === "hi" ? "समय" : "Time"}</p>
                <p className="mt-1 font-semibold">{format(new Date(event.startsAt), "hh:mm a")}</p>
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border bg-white soft-shadow">
            {event.bannerUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.bannerUrl} alt="" className="aspect-[16/10] w-full object-cover" />
            ) : (
              <div className="flex aspect-[16/10] items-end bg-gradient-to-br from-saffron/20 to-green/10 p-6">
                <p className="text-lg font-semibold">{event.venue?.city || "Event venue"}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-site grid gap-6 py-8 lg:grid-cols-3">
        <div className="rounded-xl border p-5 lg:col-span-2">
          <h2 className="mb-3 font-semibold">{locale === "hi" ? "स्थान / पता" : "Venue / Address"}</h2>
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 text-saffron" />
            {pickLocalized(event.venue?.address, locale) ||
              [pickLocalized(event.venue?.name, locale), event.venue?.city, event.venue?.state]
                .filter(Boolean)
                .join(", ")}
          </p>
          {(event.contactPersons || []).length > 0 && (
            <p className="mt-4 flex items-start gap-2 text-sm">
              <Phone className="mt-0.5 h-4 w-4 text-green" />
              {(event.contactPersons || []).map((c: { name?: string; phone?: string }) => `${c.name} – ${c.phone}`).join(" / ")}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            {event.venue?.googleMapsUrl ? (
              <Button asChild variant="outline">
                <a href={event.venue.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                  {locale === "hi" ? "दिशा निर्देश" : "Get Directions"}
                </a>
              </Button>
            ) : null}
            <Button asChild variant="outline" className="no-print">
              <a href="#" onClick={undefined}>
                <Printer className="h-4 w-4" />
                {locale === "hi" ? "प्रिंट" : "Print"}
              </a>
            </Button>
          </div>
        </div>
        <div className="rounded-xl border bg-cream p-5">
          <p className="text-sm text-muted-foreground">{locale === "hi" ? "सहभागी कंपनियाँ" : "Companies"}</p>
          <p className="text-3xl font-bold">{event.companyCount || desks.length || 0}</p>
          <p className="mt-4 text-sm text-muted-foreground">{locale === "hi" ? "उपलब्ध नौकरियाँ" : "Available jobs"}</p>
          <p className="text-3xl font-bold">{event.jobCount || jobs.length || 0}</p>
          <Button asChild variant="whatsapp" className="mt-6 w-full no-print">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle />
              {locale === "hi" ? "व्हाट्सएप पंजीकरण" : "WhatsApp Registration"}
            </a>
          </Button>
        </div>
      </section>

      {(pickLocalized(event.instructions, locale) ||
        pickLocalized(event.requiredDocuments, locale) ||
        pickLocalized(event.announcements, locale)) && (
        <section className="container-site grid gap-4 pb-8 md:grid-cols-3">
          {[
            [locale === "hi" ? "उम्मीदवार निर्देश" : "Candidate instructions", event.instructions],
            [locale === "hi" ? "आवश्यक दस्तावेज़" : "Required documents", event.requiredDocuments],
            [locale === "hi" ? "महत्वपूर्ण घोषणाएँ" : "Important announcements", event.announcements],
          ].map(([title, content]) =>
            pickLocalized(content as { en: string; hi: string }, locale) ? (
              <div key={String(title)} className="rounded-xl border bg-stone p-5">
                <h3 className="font-semibold">{String(title)}</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                  {pickLocalized(content as { en: string; hi: string }, locale)}
                </p>
              </div>
            ) : null
          )}
        </section>
      )}

      <section className="border-t border-border bg-stone py-10">
        <div className="container-site">
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {locale === "hi"
              ? "नीचे दिए गए स्थान नौकरियों के कार्यस्थल हैं, महोत्सव का पता नहीं। आप अपनी योग्यता के अनुसार एक से अधिक डेस्क पर साक्षात्कार दे सकते हैं।"
              : "Locations below are job work sites, not the Mahotsav venue. You may interview at multiple desks based on your eligibility."}
          </div>
          <h2 className="mb-6 text-2xl font-bold">
            {locale === "hi" ? "नियोक्ता डेस्क डायरेक्टरी" : "Employer Desk Directory"}
          </h2>
          <DeskDirectory locale={locale} desks={JSON.parse(JSON.stringify(desks))} jobs={JSON.parse(JSON.stringify(jobs))} />
        </div>
      </section>

      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 p-3 backdrop-blur md:hidden">
        <Button asChild variant="whatsapp" className="w-full">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <MessageCircle />
            {locale === "hi" ? "अभी पंजीकरण करें" : "Register now"}
          </a>
        </Button>
      </div>
    </div>
  );
}
