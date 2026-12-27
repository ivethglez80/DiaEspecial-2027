import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/hero";
import { PlanTable } from "@/components/home/plan-table";
import { TemplateGallery } from "@/components/home/template-gallery";
import { SponsorLink, VisitCounter } from "@/components/home/visit";
import { primaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { findManifest } from "@/invitations/templates";
import { getCatalog } from "@/lib/catalog";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const catalog = await getCatalog();
  const templates = (catalog?.templates ?? [])
    .map(findManifest)
    .filter((manifest) => manifest !== undefined);
  const column = "mx-auto w-full max-w-5xl px-6";

  return (
    <main className="flex-1 pb-20">
      <VisitCounter />
      <Hero template={templates[0]} locale={locale} />

      <section className={`${column} pt-20`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">{t("how.title")}</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {(["choose", "fill", "share"] as const).map((step, index) => (
            <li key={step} className="border-t-2 border-foreground pt-4">
              <h3 className="text-xl font-semibold">
                {index + 1}. {t(`how.${step}`)}
              </h3>
              <p className="mt-2 text-muted">{t(`how.${step}Text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      {templates.length > 0 && (
        <section className={`${column} pt-24`}>
          <h2 className="text-3xl font-semibold sm:text-4xl">{t("templates.title")}</h2>
          <p className="mt-3 max-w-prose text-muted">{t("templates.intro")}</p>
          <TemplateGallery templates={templates} locale={locale} />
        </section>
      )}

      {catalog && catalog.plans.length > 0 && (
        <section id="planes" className={`${column} scroll-mt-6 pt-24`}>
          <h2 className="text-3xl font-semibold sm:text-4xl">{t("plans.title")}</h2>
          <p className="mt-3 max-w-prose text-muted">{t("plans.intro")}</p>
          <PlanTable plans={catalog.plans} discount={catalog.transferDiscountPercent} />
        </section>
      )}

      <section className={`${column} pt-24`}>
        <div className="rounded-2xl bg-surface p-8 sm:p-10">
          <h2 className="text-2xl font-semibold sm:text-3xl">{t("custom.title")}</h2>
          <p className="mt-2 max-w-prose text-muted">{t("custom.text")}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/contacto" className={primaryButton}>
              {t("custom.contact")}
            </Link>
            {catalog?.whatsapp && (
              <a
                href={`https://wa.me/${catalog.whatsapp}`}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
              >
                {t("custom.link")}
              </a>
            )}
          </div>
        </div>
      </section>

      {catalog && catalog.sponsors.length > 0 && (
        <section className={`${column} pt-24`}>
          <h2 className="text-2xl font-semibold">{t("sponsors")}</h2>
          <ul className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
            {catalog.sponsors.map(({ id, name, logoUrl, linkUrl }) => {
              // eslint-disable-next-line @next/next/no-img-element -- es chico y ya viene achicado
              const logo = <img src={logoUrl} alt={name} loading="lazy" className="h-14 w-auto max-w-44 rounded-md bg-white object-contain p-2" />;
              return (
                <li key={id}>
                  {linkUrl ? (
                    <SponsorLink id={id} href={linkUrl}>
                      {logo}
                    </SponsorLink>
                  ) : (
                    logo
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </main>
  );
}
