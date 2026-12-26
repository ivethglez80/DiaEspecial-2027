import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DemoStudio } from "@/components/demo-studio";
import type { Catalog } from "@/contract/catalog";
import type { Locale } from "@/i18n/routing";
import { templateOption } from "@/invitations/catalog";
import { findManifest } from "@/invitations/templates";
import { apiGet } from "@/lib/server-api";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/demo">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Demo" });
  return { title: t("title"), description: t("intro") };
}

export default async function DemoPage({ params }: PageProps<"/[locale]/demo">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("Demo");

  // Solo los modelos que activó el superadmin, en su orden.
  const catalog = await apiGet<Catalog>("/catalog");
  const templates = catalog.templates
    .map(findManifest)
    .filter((manifest) => manifest !== undefined)
    .map((manifest) => templateOption(manifest, locale));

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-3 max-w-prose text-muted">{t("intro")}</p>
      {templates.length > 0 ? (
        <DemoStudio templates={templates} />
      ) : (
        <p className="mt-8">{t("empty")}</p>
      )}
    </main>
  );
}
