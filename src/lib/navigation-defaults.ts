import type { Locale } from "@/types";

export function getDefaultNav(locale: Locale) {
  const hi = locale === "hi";
  return [
    { label: hi ? "होम" : "Home", href: "/" },
    { label: hi ? "हमारे बारे में" : "About Us", href: "/about" },
    {
      label: hi ? "रोजगार महोत्सव" : "Rojgar Mahotsav",
      href: "/mahotsav",
      children: [
        { label: hi ? "आगामी कार्यक्रम" : "Upcoming Events", href: "/events" },
        { label: hi ? "पिछले कार्यक्रम" : "Past Events", href: "/events?status=completed" },
        { label: hi ? "महोत्सव पूर्ण विवरण" : "Mahotsav Full Details", href: "/mahotsav-full-details" },
      ],
    },
    { label: hi ? "नौकरियाँ" : "Jobs", href: "/jobs" },
    { label: hi ? "कंपनियाँ" : "Companies", href: "/companies" },
    { label: hi ? "यह कैसे काम करता है" : "How It Works", href: "/how-it-works" },
    { label: hi ? "कौशल विकास" : "Upskilling", href: "/upskilling" },
    { label: hi ? "पार्टनर्स" : "Partners", href: "/partners" },
    { label: hi ? "मीडिया" : "Media & Gallery", href: "/gallery" },
    { label: hi ? "पूछताछ" : "Enquiry", href: "/enquiry" },
  ];
}
