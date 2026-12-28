import Link from "next/link";
import { io } from "next/cache";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Locale } from "@/types";

export async function SiteFooter({
  locale,
  brandEn,
  brandHi,
  description,
  phone,
  email,
  address,
  labels,
}: {
  locale: Locale;
  brandEn: string;
  brandHi: string;
  description: string;
  phone?: string;
  email?: string;
  address?: string;
  labels: {
    quickLinks: string;
    employment: string;
    important: string;
    rights: string;
  };
}) {
  await io();
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t border-border bg-stone">
      <div className="tricolor-bar" />
      <div className="container-site grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-hindi text-xl font-bold">{brandHi}</p>
          {brandEn !== brandHi ? (
            <p className="mt-1 text-sm font-semibold text-saffron">{brandEn}</p>
          ) : null}
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <div>
          <h3 className="mb-3 font-semibold">{labels.quickLinks}</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/about" className="hover:text-foreground">About</Link></li>
            <li><Link href="/how-it-works" className="hover:text-foreground">How It Works</Link></li>
            <li><Link href="/team" className="hover:text-foreground">Team</Link></li>
            <li><Link href="/contact" className="hover:text-foreground">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold">{labels.employment}</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/jobs" className="hover:text-foreground">Jobs</Link></li>
            <li><Link href="/companies" className="hover:text-foreground">Companies</Link></li>
            <li><Link href="/events" className="hover:text-foreground">Events</Link></li>
            <li><Link href="/mahotsav-full-details" className="hover:text-foreground">Mahotsav Details</Link></li>
            <li><Link href="/register" className="hover:text-foreground">Candidate Register</Link></li>
            <li><Link href="/employer/register" className="hover:text-foreground">Employer Register</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-semibold">{labels.important}</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/privacy-policy" className="hover:text-foreground">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-foreground">Terms</Link></li>
            <li><Link href="/disclaimer" className="hover:text-foreground">Disclaimer</Link></li>
            <li><Link href="/admin/login" className="hover:text-foreground">Admin Login</Link></li>
          </ul>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            {phone && (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 whitespace-nowrap font-bold text-saffron transition-colors hover:text-[#C2410C]"
              >
                <Phone className="h-4 w-4 shrink-0" />
                <span>{phone}</span>
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-foreground">
                <Mail className="h-4 w-4 text-saffron" /> {email}
              </a>
            )}
            {address && (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                <span className="min-w-0 break-words leading-relaxed">
                  <span className="font-semibold text-foreground">Office Address: </span>
                  {address}
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {year} {locale === "hi" ? brandHi : brandEn}. {labels.rights}
      </div>
    </footer>
  );
}
