import Link from "next/link";
import { Briefcase, Building2, CalendarDays, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/types";
import { pickLocalized } from "@/lib/i18n/locale";

type Banner = {
  title: { en: string; hi: string };
  description?: { en: string; hi: string };
  badge?: { en: string; hi: string };
  desktopImageUrl?: string;
  backgroundColor?: string;
  ctaButtons?: { label: { en: string; hi: string }; href: string; variant?: string }[];
};

export function HeroSection({
  locale,
  banner,
  whatsappUrl,
  fallback,
}: {
  locale: Locale;
  banner: Banner | null;
  whatsappUrl: string;
  fallback: { badge: string; title: string; subtitle: string };
}) {
  const title = banner ? pickLocalized(banner.title, locale) : fallback.title;
  const description = banner
    ? pickLocalized(banner.description, locale) || fallback.subtitle
    : fallback.subtitle;
  const badge = banner ? pickLocalized(banner.badge, locale) || fallback.badge : fallback.badge;

  return (
    <section
      className="relative overflow-hidden border-b border-border"
      style={{ backgroundColor: banner?.backgroundColor || "#FFFBF2" }}
    >
      <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-saffron/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-green/10 blur-3xl" />
      <div className="container-site grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
        <div className="animate-fade-up space-y-6">
          <Badge variant="saffron" className="px-3 py-1 text-sm">
            <CalendarDays className="mr-1 h-3.5 w-3.5" />
            {badge}
          </Badge>
          <h1 className="font-hindi text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>
          <ul className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: MessageCircle, label: locale === "hi" ? "व्हाट्सएप पंजीकरण" : "WhatsApp registration" },
              { icon: Building2, label: locale === "hi" ? "नियोक्ता डेस्क" : "Employer desks" },
              { icon: Briefcase, label: locale === "hi" ? "रोजगार अवसर" : "Job opportunities" },
            ].map((item) => (
              <li key={item.label} className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-sm">
                <item.icon className="h-4 w-4 text-saffron" />
                {item.label}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="whatsapp" size="lg">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle />
                {locale === "hi" ? "व्हाट्सएप पर पंजीकरण" : "Register on WhatsApp"}
              </a>
            </Button>
            <Button asChild size="lg">
              <Link href="/mahotsav-full-details">
                {locale === "hi" ? "कार्यक्रम विवरण" : "View Event Details"}
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/companies">
                {locale === "hi" ? "कंपनियाँ देखें" : "Explore Companies"}
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-saffron/20 via-transparent to-green/20" />
          <div className="relative overflow-hidden rounded-[24px] border border-border bg-white soft-shadow">
            {banner?.desktopImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={banner.desktopImageUrl}
                alt={title}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] flex-col justify-end bg-[linear-gradient(135deg,#FFF4E5,#FFFFFF_40%,#ECFDF5)] p-8">
                <p className="font-hindi text-2xl font-bold text-foreground">
                  {locale === "hi" ? "रोजगार मेला वातावरण" : "Employment fair atmosphere"}
                </p>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  {locale === "hi"
                    ? "उम्मीदवार, नियोक्ता डेस्क और साक्षात्कार प्रक्रिया को जोड़ने वाला आधुनिक प्लेटफ़ॉर्म।"
                    : "A modern platform connecting candidates, employer desks, and interview workflows."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
