import { ContactForm } from "./contact-form";
import { getDictionary } from "@/lib/i18n/locale";
import { getSiteSettings } from "@/services/settings";
import { connectDB } from "@/lib/db/mongoose";
import { SITE_CONTACT_PHONE } from "@/lib/site-contact";

export const metadata = { title: "Contact Us" };

export default async function ContactPage() {
  const { locale } = await getDictionary();
  let settings = null;
  try {
    await connectDB();
    settings = await getSiteSettings();
  } catch {
    settings = null;
  }

  return (
    <div className="bg-stone py-12">
      <div className="container-site grid max-w-5xl gap-8 lg:grid-cols-2">
        <div>
          <h1 className="font-hindi text-3xl font-bold">
            {locale === "hi" ? "संपर्क करें" : "Contact Us"}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {locale === "hi"
              ? "उम्मीदवार या नियोक्ता सहायता के लिए हमसे जुड़ें।"
              : "Reach भारत रोजगार मंच for candidate or employer support."}
          </p>
          <div className="mt-6 space-y-2 text-sm text-muted-foreground">
            {settings?.contact?.email ? <p>Email: {settings.contact.email}</p> : null}
            <p>Phone: {SITE_CONTACT_PHONE}</p>
            <p>WhatsApp: {SITE_CONTACT_PHONE}</p>
          </div>
        </div>
        <div className="rounded-2xl border bg-white p-6 soft-shadow">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
