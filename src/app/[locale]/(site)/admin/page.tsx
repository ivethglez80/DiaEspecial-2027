import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/admin">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Admin",
  });
  return { title: t("title"), robots: { index: false } };
}

export default async function AdminPage({
  params,
}: PageProps<"/[locale]/admin">) {
  const locale = (await params).locale as Locale;
  await requireUser(locale, "superadmin");
  const { clients } = await apiGet<{ clients: number }>("/admin/summary");
  const t = await getTranslations({ locale, namespace: "Admin" });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-3 text-muted">{t("clients", { count: clients })}</p>
      <p className="mt-10 max-w-prose border-t border-border pt-8 text-muted">
        {t("empty")}
      </p>
    </main>
  );
}
