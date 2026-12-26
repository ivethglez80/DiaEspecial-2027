import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FeatureNotice } from "@/components/extras/feature-notice";
import { GiftPanel } from "@/components/extras/gift-panel";
import { InvitationHeader } from "@/components/invitation-header";
import type { Draft } from "@/contract/draft";
import type { Gift } from "@/contract/extras";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/regalos">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Gifts" });
  return { title: t("title"), robots: { index: false } };
}

export default async function GiftsPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client", `/panel/${id}/regalos`);
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, gifts] = await Promise.all([apiGet<Draft>(path), apiGet<Gift[]>(`${path}/gifts`)]);
  const t = await getTranslations({ locale, namespace: "Gifts" });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      <p className="mt-8 max-w-prose">{t("intro")}</p>
      <FeatureNotice draft={draft} feature="gifts" locale={locale} />
      <GiftPanel gifts={gifts} invitationId={draft.id} canAdd={"gifts" in draft.plan.features} />
    </main>
  );
}
