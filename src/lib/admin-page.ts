import "server-only";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { requireUser } from "./server-api";

/** Lo que repite cada página del panel: exigir el rol y traer los textos. */
export async function adminPage(params: Promise<{ locale: string }>) {
  const locale = (await params).locale as Locale;
  await requireUser(locale, "superadmin");
  return { locale, t: await getTranslations({ locale, namespace: "Admin" }) };
}

type TitleKey = "title" | "inquiries.title" | "clientList.title" | "metrics.title" | "plans.title" | "plans.new" | "plans.edit" | "templates.title" | "orders.title" | "settings.title" | "emails.title" | "sponsors.title" | "sponsors.new" | "sponsors.edit";

export const adminMetadata =
  (key: TitleKey) =>
  async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params;
    const t = await getTranslations({ locale: locale as Locale, namespace: "Admin" });
    return { title: t(key), robots: { index: false } };
  };
