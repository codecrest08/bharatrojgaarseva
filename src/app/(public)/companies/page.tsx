import Link from "next/link";
import { connectDB } from "@/lib/db/mongoose";
import { getDictionary, pickLocalized } from "@/lib/i18n/locale";
import { Company } from "@/models";

export const metadata = { title: "Companies" };

export default async function CompaniesPage() {
  const { locale, t } = await getDictionary();
  let companies: Awaited<ReturnType<typeof Company.find>> = [];
  try {
    await connectDB();
    companies = await Company.find({ status: "published", isDeleted: { $ne: true } })
      .sort({ isFeatured: -1, displayOrder: 1 })
      .lean();
  } catch {
    companies = [];
  }

  return (
    <div className="bg-stone py-12">
      <div className="container-site">
        <h1 className="text-3xl font-bold">{locale === "hi" ? "कंपनियाँ" : "Companies"}</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.length ? (
            companies.map((company) => (
              <Link
                key={String(company._id)}
                href={`/companies/${company.slug}`}
                className="rounded-xl border bg-white p-5 soft-shadow transition hover:border-saffron/40"
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-muted">
                  {company.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={company.logoUrl} alt="" className="h-12 w-12 object-contain" />
                  ) : (
                    <span className="text-xs font-bold text-saffron">LOGO</span>
                  )}
                </div>
                <h2 className="font-semibold">{pickLocalized(company.name, locale)}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{company.industry}</p>
                <p className="mt-3 text-xs text-saffron">
                  {company.opportunitiesCount || 0} {locale === "hi" ? "अवसर" : "opportunities"}
                </p>
              </Link>
            ))
          ) : (
            <p className="col-span-full rounded-xl border border-dashed bg-white p-10 text-center text-muted-foreground">
              {t.common.empty}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
