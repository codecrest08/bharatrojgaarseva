import { Suspense } from "react";
import { io } from "next/cache";
import { AnnouncementBar } from "@/components/public/announcement-bar";
import { FloatingWhatsApp } from "@/components/public/floating-whatsapp";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { getDefaultNav } from "@/lib/navigation-defaults";
import { buildWhatsAppUrl, fillTemplate } from "@/lib/whatsapp";
import { connectDB } from "@/lib/db/mongoose";
import { Announcement, NavigationMenu } from "@/models";
import { getSiteSettings } from "@/services/settings";
import { PublicChromeVisibility } from "@/components/public/public-chrome-visibility";
import { SITE_CONTACT_PHONE, SITE_OFFICE_ADDRESS } from "@/lib/site-contact";

async function PublicChrome({ children }: { children: React.ReactNode }) {
  await io();
  const { locale, t } = await getDictionary();

  let settings = null;
  let announcement = null;
  let navItems = getDefaultNav(locale);

  try {
    await connectDB();
    settings = await getSiteSettings();
    announcement = await Announcement.findOne({ isVisible: true }).sort({ displayOrder: 1 }).lean();
    type NavRow = {
      label: { en: string; hi: string };
      href: string;
      isVisible?: boolean;
      displayOrder?: number;
    };
    type NavItemRow = NavRow & { children?: NavRow[] };
    const nav = (await NavigationMenu.findOne({ location: "header" }).lean()) as {
      items?: NavItemRow[];
    } | null;
    if (nav?.items?.length) {
      navItems = nav.items
        .filter((i) => i.isVisible !== false)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
        .map((item) => {
          const label = pickLocalized(item.label, locale);
          const normalizedHref = item.href.split(/[?#]/, 1)[0].replace(/\/+$/, "");
          const normalizedLabel = label.trim().toLocaleLowerCase();
          const isContactItem =
            normalizedHref === "/contact" ||
            ["contact", "contact us", "संपर्क", "संपर्क करें"].includes(normalizedLabel);

          return {
            label: isContactItem ? (locale === "hi" ? "पूछताछ" : "Enquiry") : label,
            href: isContactItem ? "/enquiry" : item.href,
            children: (item.children || [])
              .filter((c) => c.isVisible !== false)
              .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
              .map((c) => ({
                label: pickLocalized(c.label, locale),
                href: c.href,
              })),
          };
        });
    }
  } catch {
    // Render with defaults when DB is unavailable
  }

  const brandEn = settings?.organizationName?.en || t.brand;
  const brandHi = settings?.organizationName?.hi || t.brandHi;
  const whatsappNumber = settings?.contact?.whatsappNumber || "919999999999";
  const whatsappMessage = fillTemplate(
    settings?.whatsappTemplates?.candidateRegistration ||
      "Namaste! I want to register as a candidate with Bharat Rojgar Seva.",
    {}
  );
  const whatsappUrl = buildWhatsAppUrl(whatsappNumber, whatsappMessage);

  return (
    <PublicChromeVisibility
      announcement={
        settings?.appearance?.showAnnouncementBar !== false ? (
        <AnnouncementBar
          locale={locale}
          announcement={
            announcement
              ? {
                  text: announcement.text,
                  backgroundColor: announcement.backgroundColor,
                  textColor: announcement.textColor,
                  phoneNumbers: announcement.phoneNumbers,
                  linkUrl: announcement.linkUrl,
                  isScrolling: announcement.isScrolling,
                }
              : {
                  text: {
                    en: "Free Rojgar Mahotsav registration open. Contact us for employment opportunities.",
                    hi: "निःशुल्क रोजगार महोत्सव पंजीकरण खुला है। रोजगार अवसरों के लिए संपर्क करें।",
                  },
                  backgroundColor: "#EA580C",
                  phoneNumbers: settings?.contact?.phones || [],
                }
          }
        />
        ) : null
      }
      header={
        <SiteHeader
          locale={locale}
          brandEn={brandEn}
          brandHi={brandHi}
          logoUrl={settings?.logoUrl}
          navItems={navItems}
          whatsappUrl={whatsappUrl}
          labels={{
            adminLogin: t.nav.adminLogin,
            whatsappRegister: t.nav.whatsappRegister,
          }}
        />
      }
      footer={
        <SiteFooter
          locale={locale}
          brandEn={brandEn}
          brandHi={brandHi}
          description={
            pickLocalized(settings?.description, locale) ||
            (locale === "hi"
              ? "भारत भर में नौकरी चाहने वालों और नियोक्ताओं को जोड़ने वाला रोजगार मंच।"
              : "An employment platform connecting job seekers and employers across India.")
          }
          phone={SITE_CONTACT_PHONE}
          email={settings?.contact?.email}
          address={SITE_OFFICE_ADDRESS}
          labels={t.footer}
        />
      }
      floatingWhatsApp={
        settings?.appearance?.showFloatingWhatsApp !== false ? (
          <FloatingWhatsApp href={whatsappUrl} />
        ) : null
      }
    >
      {children}
    </PublicChromeVisibility>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="container-site py-20 text-center text-muted-foreground">Loading...</div>}>
      <PublicChrome>{children}</PublicChrome>
    </Suspense>
  );
}
