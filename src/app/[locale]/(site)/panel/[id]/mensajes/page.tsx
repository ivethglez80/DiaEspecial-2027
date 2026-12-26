import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FeatureNotice } from "@/components/extras/feature-notice";
import { ContributionPanel } from "@/components/extras/contribution-panel";
import { InvitationHeader } from "@/components/invitation-header";
import type { Draft } from "@/contract/draft";
import type { Contributions } from "@/contract/extras";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/mensajes">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Contributions" });
  return { title: t("title"), robots: { index: false } };
}

export default async function ContributionsPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client", `/panel/${id}/mensajes`);
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, { songs, entries }] = await Promise.all([
    apiGet<Draft>(path),
    apiGet<Contributions>(`${path}/contributions`),
  ]);
  const t = await getTranslations({ locale, namespace: "Contributions" });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      <p className="mt-8 max-w-prose">{t("intro")}</p>
      <ContributionPanel
        songs={songs}
        entries={entries}
        invitationId={draft.id}
        canTranslate={"translation" in draft.plan.features}
        songsNotice={<FeatureNotice draft={draft} feature="songs" locale={locale} />}
        entriesNotice={<FeatureNotice draft={draft} feature="guestbook" locale={locale} />}
      />
    </main>
  );
}
