import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InquiryForm } from "@/components/inquiry-form";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

type Props = PageProps<"/[locale]/arrepentimiento">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Inquiry" });
  return { title: t("withdrawalTitle"), description: t("withdrawalIntro") };
}

export default async function WithdrawalPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Inquiry" });
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{t("withdrawalTitle")}</h1>
      <p className="mt-3 text-muted">{t("withdrawalIntro")}</p>
      <InquiryForm kind="withdrawal" />
      <p className="mt-6 text-sm">
        <Link href="/terminos" className="underline underline-offset-4 hover:text-accent">
          {t("seeTerms")}
        </Link>
      </p>
    </main>
  );
}
