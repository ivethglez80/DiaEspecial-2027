import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { requireUser } from "@/lib/server-api";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/panel">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Panel",
  });
  return { title: t("title"), robots: { index: false } };
}

export default async function PanelPage({
  params,
}: PageProps<"/[locale]/panel">) {
  const locale = (await params).locale as Locale;
  const user = await requireUser(locale, "client");
  const t = await getTranslations({ locale, namespace: "Panel" });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight text-balance wrap-anywhere">
        {t("greeting", { name: user.name })}
      </h1>
      <section className="mt-10 border-t border-border pt-8">
        <h2 className="text-lg font-semibold">{t("invitations")}</h2>
        <p className="mt-2 max-w-prose text-muted">{t("empty")}</p>
      </section>
    </main>
  );
}
