import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InquiryForm } from "@/components/inquiry-form";
import type { Locale } from "@/i18n/routing";
import { getCatalog } from "@/lib/catalog";

type Props = PageProps<"/[locale]/contacto">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Inquiry" });
  return { title: t("contactTitle"), description: t("contactIntro") };
}

export default async function ContactPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Inquiry" });
  const whatsapp = (await getCatalog())?.whatsapp;
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{t("contactTitle")}</h1>
      <p className="mt-3 text-muted">{t("contactIntro")}</p>
      <InquiryForm kind="contact" />
      {whatsapp && (
        <p className="mt-6 text-muted">
          {t("or")}{" "}
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener"
            className="text-foreground underline underline-offset-4 hover:text-accent"
          >
            WhatsApp
          </a>
        </p>
      )}
    </main>
  );
}
