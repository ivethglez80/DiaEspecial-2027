import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FeatureNotice } from "@/components/extras/feature-notice";
import { QuizPanel } from "@/components/extras/quiz-panel";
import { InvitationHeader } from "@/components/invitation-header";
import type { Draft } from "@/contract/draft";
import type { QuizQuestion } from "@/contract/extras";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/quiz">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Quiz" });
  return { title: t("title"), robots: { index: false } };
}

export default async function QuizPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client", `/panel/${id}/quiz`);
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, questions] = await Promise.all([apiGet<Draft>(path), apiGet<QuizQuestion[]>(`${path}/quiz`)]);
  const t = await getTranslations({ locale, namespace: "Quiz" });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      <p className="mt-8 max-w-prose">{t("intro")}</p>
      <FeatureNotice draft={draft} feature="quiz" locale={locale} />
      <QuizPanel questions={questions} invitationId={draft.id} canAdd={"quiz" in draft.plan.features} />
    </main>
  );
}
