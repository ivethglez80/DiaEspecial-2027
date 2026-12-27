import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { Business } from "@/contract/catalog";
import type { Locale } from "@/i18n/routing";

/** Cambiarla al tocar los textos legales. */
const UPDATED = "2026-12-26";

/** Los textos legales están solo en español: es la versión que vale. */
export async function LegalPage({ locale, title, children }: { locale: Locale; title: string; children: ReactNode }) {
  const t = await getTranslations({ locale, namespace: "Legal" });
  const format = await getFormatter({ locale });
  const date = format.dateTime(new Date(UPDATED), { dateStyle: "long", timeZone: "UTC" });
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 sm:py-16">
      {locale !== "es" && <p className="mb-6 rounded-xl bg-surface p-4">{t("onlySpanish")}</p>}
      <h1 lang="es" className="text-3xl font-semibold tracking-tight text-balance">
        {title}
      </h1>
      <p className="mt-2 text-muted">{t("updated", { date })}</p>
      <article
        lang="es"
        className="mt-8 max-w-prose space-y-4 leading-relaxed wrap-anywhere [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5"
      >
        {children}
      </article>
    </main>
  );
}

export const BusinessData = ({ business }: { business: Business | null | undefined }) =>
  business ? (
    <p>
      {business.name}, CUIT {business.taxId}, con domicilio en {business.address}. Email:{" "}
      <a href={`mailto:${business.email}`}>{business.email}</a>.
    </p>
  ) : null;
