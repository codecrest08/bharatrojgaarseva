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
  } catch {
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
          <CandidateRegisterForm locale={locale} events={events} jobSlug={jobSlug.slice(0, 160)} />
        </div>
      </div>
    </div>
  );
}
