import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DemoStudio } from "@/components/demo-studio";
import type { Locale } from "@/i18n/routing";
import { manifests } from "@/invitations/templates";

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

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-3 max-w-prose text-muted">{t("intro")}</p>
      <DemoStudio
        templates={manifests.map(({ key, name, description, palettes }) => ({
          key,
          name,
          description: description[locale],
          palettes: palettes.map((palette) => ({
            key: palette.key,
            name: palette.name[locale],
            colors: [palette.colors.accent, palette.colors.soft, palette.colors.metal],
          })),
        }))}
      />
    </main>
  );
}
