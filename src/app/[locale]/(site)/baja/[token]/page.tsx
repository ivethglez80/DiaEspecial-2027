import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { OptOutForm } from "@/components/opt-out-form";
import type { Locale } from "@/i18n/routing";

type Props = PageProps<"/[locale]/baja/[token]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "OptOut" });
  return { title: t("title"), robots: { index: false } };
}

export default async function OptOutPage({ params }: Props) {
  const { token, ...rest } = await params;
  const t = await getTranslations({ locale: rest.locale as Locale, namespace: "OptOut" });
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{t("title")}</h1>
      <p className="mt-3 text-muted">{t("text")}</p>
      <OptOutForm token={token} />
    </main>
  );
}
