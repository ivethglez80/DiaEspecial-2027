import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CreateInvitation } from "@/components/editor/create-invitation";
import type { Locale } from "@/i18n/routing";
import { getDesignOptions } from "@/lib/design-options";
import { safeReturnPath } from "@/lib/roles";
import { requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/nueva">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("createTitle"), robots: { index: false } };
}

export default async function NewInvitationPage({ params, searchParams }: Props) {
  const locale = (await params).locale as Locale;
  const { plan } = await searchParams;
  await requireUser(locale, "client", safeReturnPath(`/panel/nueva?plan=${plan}`));
  const t = await getTranslations({ locale, namespace: "Editor" });
  const options = await getDesignOptions(locale);
  const isAvailable = options.plans.length > 0 && options.templates.length > 0;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">{t("createTitle")}</h1>
        <p className="mt-3 mb-8 text-muted">{t(isAvailable ? "createIntro" : "unavailable")}</p>
        {isAvailable && <CreateInvitation options={options} initialPlanId={typeof plan === "string" ? plan : undefined} />}
      </div>
    </main>
  );
}
