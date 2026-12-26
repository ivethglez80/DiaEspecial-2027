import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ForgotForm } from "@/components/auth/recovery-forms";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

type Props = PageProps<"/[locale]/recuperar">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Auth.forgot" });
  return { title: t("title") };
}

export default async function ForgotPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Auth.forgot" });
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{t("title")}</h1>
      <p className="mt-3 text-muted">{t("intro")}</p>
      <ForgotForm />
      <p className="mt-6 text-sm">
        <Link href="/ingresar" className="underline underline-offset-4 hover:text-accent">
          {t("back")}
        </Link>
      </p>
    </main>
  );
}
