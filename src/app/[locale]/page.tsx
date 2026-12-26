import { useFormatter, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import type { Locale } from "@/i18n/routing";

const sampleDate = new Date("2026-08-15T12:00:00Z");

export default function HomePage({ params }: PageProps<"/[locale]">) {
  // El layout ya validó que el idioma exista.
  const { locale } = use(params);
  setRequestLocale(locale as Locale);

  const t = useTranslations("Home");
  const format = useFormatter();

  const samples = [
    {
      label: t("dateLabel"),
      value: format.dateTime(sampleDate, { dateStyle: "full" }),
    },
    { label: t("numberLabel"), value: format.number(1234567.89) },
    { label: t("pluralLabel"), value: t("items", { count: 3 }) },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16 sm:py-24">
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        {t("title")}
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-muted">{t("intro")}</p>

      <dl className="mt-14 divide-y divide-border border-y border-border">
        {samples.map(({ label, value }) => (
          <div key={label} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
            <dt className="text-muted">{label}</dt>
            <dd className="sm:col-span-2">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
