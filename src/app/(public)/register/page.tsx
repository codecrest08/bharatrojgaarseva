import { CandidateRegisterForm } from "@/components/forms/candidate-register-form";
import { getDictionary } from "@/lib/i18n/locale";
import { connectDB } from "@/lib/db/mongoose";
import { Event } from "@/models";

export const metadata = {
  title: "Candidate Registration",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string | string[] }>;
}) {
  const { locale } = await getDictionary();
  const search = await searchParams;
  const jobSlug = (Array.isArray(search.job) ? search.job[0] : search.job) || "";
  let events: { _id: string; title: string }[] = [];
  let eventsUnavailable = false;
  try {
    await connectDB();
    const docs = await Event.find({
      registrationOpen: true,
      status: { $in: ["published", "upcoming", "ongoing"] },
      isDeleted: { $ne: true },
    })
      .sort({ startsAt: 1 })
      .limit(20)
      .lean();
    events = docs.map((e) => ({
      _id: String(e._id),
      title: locale === "hi" ? e.title.hi || e.title.en : e.title.en || e.title.hi,
    }));
  } catch (error) {
    eventsUnavailable = true;
    console.error(
      "Could not load registration event options:",
      error instanceof Error ? error.name : "Unknown error"
    );
    events = [];
  }

  return (
    <div className="bg-stone py-12">
      <div className="container-site max-w-3xl">
        <h1 className="font-hindi text-3xl font-bold">
          {locale === "hi" ? "उम्मीदवार पंजीकरण" : "Candidate Registration"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {locale === "hi"
            ? "अपनी जानकारी भरें। संवेदनशील पहचान दस्तावेज़ आवश्यक नहीं हैं।"
            : "Fill in your details. Sensitive identity documents are not required."}
        </p>
        <div className="mt-8 rounded-2xl border border-border bg-white p-6 soft-shadow sm:p-8">
          {eventsUnavailable ? (
            <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
              {locale === "hi"
                ? "कार्यक्रम विकल्प अभी उपलब्ध नहीं हैं। आप फिर भी उम्मीदवार पंजीकरण जमा कर सकते हैं।"
                : "Event options are temporarily unavailable. You can still submit your candidate registration."}
            </p>
          ) : null}
          <CandidateRegisterForm
            locale={locale}
            events={events}
            jobSlug={jobSlug.slice(0, 160)}
            eventsUnavailable={eventsUnavailable}
          />
        </div>
      </div>
    </div>
  );
}
