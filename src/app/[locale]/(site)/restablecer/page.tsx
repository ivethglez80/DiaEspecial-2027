import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ResetForm } from "@/components/auth/recovery-forms";
import type { Locale } from "@/i18n/routing";

type Props = PageProps<"/[locale]/restablecer">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Auth.reset" });
  // El link lleva una llave: que no salga hacia otros sitios.
  return { title: t("title"), robots: { index: false }, referrer: "no-referrer" };
}

/** Se llega desde el link del email. */
export default async function ResetPage({ params, searchParams }: Props) {
  const locale = (await params).locale as Locale;
  const { token } = await searchParams;
  const t = await getTranslations({ locale, namespace: "Auth.reset" });
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{t("title")}</h1>
      {token && <p className="mt-3 text-muted">{t("intro")}</p>}
      <ResetForm token={typeof token === "string" ? token : null} />
    </main>
  );
}
