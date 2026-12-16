import { format } from "date-fns";
import {
  Briefcase,
  Building2,
  CalendarRange,
  MapPinned,
  MessageSquare,
  Users,
  UserCheck,
  Handshake,
} from "lucide-react";
import type { Locale } from "@/types";

const icons = [MessageSquare, Users, Briefcase, Handshake, Building2, CalendarRange, MapPinned, UserCheck];

export function StatsSection({
  locale,
  stats,
  lastUpdatedAt,
  mode,
}: {
  locale: Locale;
  stats: {
    conversations: number;
    candidates: number;
    jobs: number;
    connections: number;
    companies: number;
    events: number;
    cities: number;
    placements: number;
  };
  lastUpdatedAt?: Date | string | null;
  mode: "manual" | "calculated";
}) {
  const items = [
    { label: locale === "hi" ? "बातचीत शुरू" : "Conversations Started", value: stats.conversations },
    { label: locale === "hi" ? "पंजीकृत उम्मीदवार" : "Registered Candidates", value: stats.candidates },
    { label: locale === "hi" ? "उपलब्ध नौकरियाँ" : "Available Jobs", value: stats.jobs },
    { label: locale === "hi" ? "कनेक्शन भेजे" : "Connections Sent", value: stats.connections },
    { label: locale === "hi" ? "सहभागी कंपनियाँ" : "Participating Companies", value: stats.companies },
    { label: locale === "hi" ? "रोजगार कार्यक्रम" : "Employment Events", value: stats.events },
    { label: locale === "hi" ? "शहर कवर" : "Cities Covered", value: stats.cities },
    { label: locale === "hi" ? "सफल प्लेसमेंट" : "Successful Placements", value: stats.placements },
  ];

  return (
    <section className="bg-white py-14">
      <div className="container-site">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-bold sm:text-3xl">
            {locale === "hi" ? "हमारे आँकड़े" : "Platform statistics"}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {mode === "manual"
              ? locale === "hi"
                ? "प्रशासक द्वारा अद्यतन आँकड़े"
                : "Administrator-maintained statistics"
              : locale === "hi"
                ? "डेटाबेस से गणना किए गए आँकड़े"
                : "Database-calculated statistics"}
            {lastUpdatedAt
              ? ` · ${locale === "hi" ? "अद्यतन" : "Updated"} ${format(new Date(lastUpdatedAt), "dd MMM yyyy")}`
              : ""}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => {
            const Icon = icons[index]!;
            return (
              <div key={item.label} className="rounded-xl border border-border bg-cream p-5 soft-shadow">
                <div className="mb-3 inline-flex rounded-xl bg-saffron-light p-2.5 text-saffron">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-2xl font-bold tabular-nums">{item.value.toLocaleString("en-IN")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
