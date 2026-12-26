import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DoorList } from "@/components/event/door-list";
import type { Locale } from "@/i18n/routing";
import { ENTRY_CODE_PARAM } from "@/invitations/entry-path";

type Props = PageProps<"/[locale]/ingreso">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Door" });
  return { title: t("title"), robots: { index: false }, referrer: "no-referrer" };
}

export default async function DoorPage({ params, searchParams }: Props) {
  const locale = (await params).locale as Locale;
  const code = (await searchParams)[ENTRY_CODE_PARAM];
  const t = await getTranslations({ locale, namespace: "Door" });
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      {/* `key`: otro QR es otra consulta. */}
      <DoorList key={String(code)} code={typeof code === "string" ? code : undefined} />
    </main>
  );
}
