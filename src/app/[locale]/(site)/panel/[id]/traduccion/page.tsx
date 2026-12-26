import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FeatureNotice } from "@/components/extras/feature-notice";
import { TranslationPanel } from "@/components/extras/translation-panel";
import { InvitationHeader } from "@/components/invitation-header";
import { draftFeature, type Draft } from "@/contract/draft";
import type { TranslationList } from "@/contract/extras";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/traduccion">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Translations" });
  return { title: t("title"), robots: { index: false } };
}

export default async function TranslationsPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client", `/panel/${id}/traduccion`);
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, list] = await Promise.all([apiGet<Draft>(path), apiGet<TranslationList>(`${path}/translations`)]);
  const t = await getTranslations({ locale, namespace: "Translations" });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      <p className="mt-8 max-w-prose">{t("intro")}</p>
      <FeatureNotice draft={draft} feature="translation" locale={locale} />
      {"translation" in draft.plan.features && (
        <TranslationPanel
          {...list}
          invitationId={draft.id}
          original={draft.locale}
          max={draft.plan.features.translation?.languages ?? 0}
          isEnabled={draftFeature(draft, "translation").enabled}
        />
      )}
    </main>
  );
}
