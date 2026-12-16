import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { ContentPage } from "@/models";

export const metadata = { title: "FAQ" };

export default async function Page() {
  const { locale } = await getDictionary();
  let page = null;
  try {
    await connectDB();
    page = await ContentPage.findOne({ slug: "faq", status: "published" }).lean();
  } catch {}
  const title = page ? pickLocalized(page.title, locale) : (locale === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "FAQ");
  const body = page ? pickLocalized(page.content, locale) : "Answers about registration, events, and employment processes.";
  return (
    <div className={"bg-stone py-12"}>
      <div className={"container-site max-w-3xl"}>
        <h1 className={"font-hindi text-3xl font-bold"}>{title}</h1>
        <div className={"prose prose-neutral mt-6 max-w-none whitespace-pre-wrap rounded-2xl border bg-white p-6 text-muted-foreground soft-shadow"}>
          {body}
        </div>
      </div>
    </div>
  );
}
