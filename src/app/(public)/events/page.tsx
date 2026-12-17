import { EventCard } from "@/components/public/home/event-card";
import { getDictionary } from "@/lib/i18n/locale";
import { listPublicEvents } from "@/services/public-events";

export const metadata = { title: "Events" };

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { locale, t } = await getDictionary();
  const { status } = await searchParams;
  const events = await listPublicEvents(status === "completed" ? "completed" : "active");

  return (
    <div className="bg-stone py-12">
      <div className="container-site">
        <h1 className="text-3xl font-bold">
          {status === "completed"
            ? locale === "hi"
              ? "पिछले कार्यक्रम"
              : "Past Events"
            : locale === "hi"
              ? "रोजगार कार्यक्रम"
              : "Employment Events"}
        </h1>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.length ? (
            events.map((event) => <EventCard key={String(event._id)} locale={locale} event={event} />)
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
