import { notFound } from "next/navigation";
import { format } from "date-fns";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { MediaArticle } from "@/models";

export default async function MediaArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale } = await getDictionary();
  await connectDB().catch(() => null);
  const article = await MediaArticle.findOne({
    slug,
    status: "published",
    isDeleted: { $ne: true },
  })
    .lean()
    .catch(() => null);
  if (!article) notFound();

  return (
    <article className="bg-stone py-12">
      <div className="container-site max-w-3xl rounded-2xl border bg-white p-6 soft-shadow sm:p-8">
        <p className="text-xs uppercase tracking-wide text-saffron">{article.type}</p>
        <h1 className="mt-2 text-3xl font-bold">{pickLocalized(article.title, locale)}</h1>
        {article.publishedAt ? (
          <p className="mt-2 text-sm text-muted-foreground">
            {format(new Date(article.publishedAt), "dd MMM yyyy")}
          </p>
        ) : null}
        <div className="mt-6 whitespace-pre-wrap text-muted-foreground">
          {pickLocalized(article.content, locale) || pickLocalized(article.excerpt, locale)}
        </div>
        {article.externalUrl ? (
          <a
            href={article.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block text-saffron underline"
          >
            Read original coverage
          </a>
        ) : null}
      </div>
    </article>
  );
}
