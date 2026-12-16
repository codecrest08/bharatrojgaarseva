import Link from "next/link";
import { format } from "date-fns";
import { CalendarDays, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { pickLocalized } from "@/lib/i18n/locale";
import type { Locale } from "@/types";

export function EventCard({
  locale,
  event,
}: {
  locale: Locale;
  event: {
    slug: string;
    title: { en: string; hi: string };
    startsAt: Date | string;
    eventType?: string;
    status?: string;
    venue?: { city?: string; state?: string; name?: { en: string; hi: string } };
    cityImageUrl?: string;
    companyCount?: number;
    registrationOpen?: boolean;
    isFeatured?: boolean;
  };
}) {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-white soft-shadow transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/9] bg-gradient-to-br from-saffron-light to-green/10">
        {event.cityImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.cityImageUrl} alt="" className="h-full w-full object-cover" />
        ) : null}
        <div className="absolute left-3 top-3 flex gap-2">
          {event.isFeatured ? <Badge variant="saffron">Featured</Badge> : null}
          <Badge variant="green">{event.eventType || "physical"}</Badge>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <h3 className="font-hindi text-lg font-semibold leading-snug">
          {pickLocalized(event.title, locale)}
        </h3>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-saffron" />
            {format(new Date(event.startsAt), "dd MMM yyyy, hh:mm a")}
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-green" />
            {[pickLocalized(event.venue?.name, locale), event.venue?.city, event.venue?.state]
              .filter(Boolean)
              .join(", ") || "—"}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="text-xs text-muted-foreground">
            {event.companyCount || 0} {locale === "hi" ? "कंपनियाँ" : "companies"}
            {" · "}
            {event.registrationOpen
              ? locale === "hi"
                ? "पंजीकरण खुला"
                : "Registration open"
              : locale === "hi"
                ? "बंद"
                : "Closed"}
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href={`/events/${event.slug}`}>
              {locale === "hi" ? "विवरण" : "View Details"}
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
