import { Megaphone, Phone } from "lucide-react";
import type { Locale } from "@/types";
import { pickLocalized } from "@/lib/i18n/locale";

type Announcement = {
  text: { en: string; hi: string };
  backgroundColor?: string;
  textColor?: string;
  phoneNumbers?: string[];
  linkUrl?: string;
  isScrolling?: boolean;
};

export function AnnouncementBar({
  announcement,
  locale,
}: {
  announcement: Announcement | null;
  locale: Locale;
}) {
  if (!announcement) return null;
  const text = pickLocalized(announcement.text, locale);
  const phones = announcement.phoneNumbers || [];

  return (
    <div
      className="no-print relative z-50 text-sm"
      style={{
        backgroundColor: announcement.backgroundColor || "#EA580C",
        color: announcement.textColor || "#FFFFFF",
      }}
    >
      <div className="container-site flex flex-wrap items-center justify-between gap-2 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Megaphone className="h-4 w-4 shrink-0" />
          {announcement.linkUrl ? (
            <a href={announcement.linkUrl} className="truncate hover:underline">
              {text}
            </a>
          ) : (
            <p className={`truncate ${announcement.isScrolling ? "animate-pulse" : ""}`}>{text}</p>
          )}
        </div>
        {phones.length > 0 && (
          <div className="flex shrink-0 flex-nowrap items-center gap-3">
            {phones.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1 whitespace-nowrap font-semibold hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                {phone}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
