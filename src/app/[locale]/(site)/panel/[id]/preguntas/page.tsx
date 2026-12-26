import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { QuestionPanel } from "@/components/guests/question-panel";
import { InvitationHeader } from "@/components/invitation-header";
import type { Draft } from "@/contract/draft";
import type { Question } from "@/contract/guests";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { questionPresets } from "@/invitations/question-presets";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/preguntas">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Questions" });
  return { title: t("title"), robots: { index: false } };
}

export default async function QuestionsPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client");
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, questions] = await Promise.all([
    apiGet<Draft>(path),
    apiGet<Question[]>(`${path}/questions`),
  ]);
  const t = await getTranslations({ locale, namespace: "Questions" });
  const max = draft.plan.features.rsvp?.questions ?? 0;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      {max === 0 && questions.length === 0 ? (
        <p className="mt-8 max-w-prose">
          {t("notIncluded")}{" "}
          <Link
            href={draft.payment === "paid" ? `/panel/${draft.id}/pagar` : `/panel/${draft.id}`}
            className="font-medium underline underline-offset-4"
          >
            {t("seePlans")}
          </Link>
        </p>
      ) : (
        <>
          <p className="mt-8 max-w-prose">{t("intro")}</p>
          <QuestionPanel
            questions={questions}
            presets={await questionPresets(draft.locale)}
            max={max}
            invitationId={draft.id}
          />
        </>
      )}
    </main>
  );
}
