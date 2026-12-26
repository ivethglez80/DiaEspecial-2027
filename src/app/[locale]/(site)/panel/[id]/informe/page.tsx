import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { InvitationHeader } from "@/components/invitation-header";
import { TranslateLink } from "@/components/extras/translate-link";
import { quietButton } from "@/components/styles";
import type { Draft } from "@/contract/draft";
import type { Report } from "@/contract/event";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/informe">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Report" });
  return { title: t("title"), robots: { index: false } };
}

export default async function ReportPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client", `/panel/${id}/informe`);
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, report] = await Promise.all([apiGet<Draft>(path), apiGet<Report>(`${path}/report`)]);
  const t = await getTranslations({ locale, namespace: "Report" });
  const tAnswer = await getTranslations({ locale, namespace: "Invitation.rsvp" });
  const format = await getFormatter({ locale });
  const { groups, people, questions, photos, quiz, gifts } = report;

  const rows: [string, string][] = [
    [t("coming"), t("people", { count: people.coming })],
    ...(people.arrived === null ? [] : [[t("arrived"), t("people", { count: people.arrived })] as [string, string]]),
    [t("yes"), t("groups", { count: groups.yes })],
    [t("no"), t("groups", { count: groups.no })],
    ...(groups.pending ? [[t("pending"), t("groups", { count: groups.pending })] as [string, string]] : []),
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />

      <section className="mt-10 max-w-2xl">
        <h2 className="text-xl font-semibold">{t("attendance")}</h2>
        <dl className="mt-3 divide-y divide-border border-y border-border">
          {rows.map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-x-6 py-3">
              <dt>{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {questions.length > 0 && (
        <section className="mt-12 max-w-2xl">
          <h2 className="text-xl font-semibold">{t("answers")}</h2>
          <div className="mt-4 space-y-8">
            {questions.map(({ id: questionId, text, type, options, totals, texts }) => (
              <div key={questionId}>
                <h3 className="font-semibold wrap-anywhere">{text}</h3>
                {type === "text" ? (
                  texts.length ? (
                    <ul className="mt-2 space-y-2">
                      {texts.map((answer, index) => (
                        <li key={index} className="wrap-anywhere">
                          {answer.text} <span className="text-sm text-muted">{answer.author}</span>
                          {"translation" in draft.plan.features && (
                            <p>
                              <TranslateLink text={answer.text} />
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-muted">{t("noAnswers")}</p>
                  )
                ) : (
                  <dl className="mt-2 divide-y divide-border border-y border-border">
                    {Object.entries(totals).map(([key, count]) => (
                      <div key={key} className="flex justify-between gap-6 py-2">
                        <dt className="wrap-anywhere">
                          {type === "yesNo"
                            ? tAnswer(key === "true" ? "answerYes" : "answerNo")
                            : options.find((option) => option.id === key)?.text}
                        </dt>
                        <dd className="font-semibold tabular-nums">{count}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {gifts && (
        <section className="mt-12 max-w-2xl">
          <h2 className="text-xl font-semibold">{t("gifts")}</h2>
          <dl className="mt-3 divide-y divide-border border-y border-border">
            {gifts.map(({ name, reservedBy }, index) => (
              <div key={index} className="flex flex-wrap justify-between gap-x-6 py-3">
                <dt className="wrap-anywhere">{name}</dt>
                <dd className={reservedBy ? "font-semibold wrap-anywhere" : "text-muted"}>{reservedBy ?? t("giftFree")}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {quiz && (
        <section className="mt-12 max-w-2xl">
          <h2 className="text-xl font-semibold">{t("quiz")}</h2>
          {quiz.players.length === 0 ? (
            <p className="mt-2 text-muted">{t("noPlayers")}</p>
          ) : (
            <>
              <ol className="mt-3 divide-y divide-border border-y border-border">
                {quiz.players.map(({ name, score, total }, index) => (
                  <li key={index} className="flex justify-between gap-6 py-3">
                    <span className="wrap-anywhere">{name}</span>
                    <span className="font-semibold whitespace-nowrap tabular-nums">{t("score", { score, total })}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-8 space-y-8">
                {quiz.questions.map(({ id: questionId, text, options, correctId, totals }) => (
                  <div key={questionId}>
                    <h3 className="font-semibold wrap-anywhere">{text}</h3>
                    <dl className="mt-2 divide-y divide-border border-y border-border">
                      {options.map((option) => (
                        <div key={option.id} className="flex justify-between gap-6 py-2">
                          <dt className="wrap-anywhere">
                            {option.id === correctId ? t("rightAnswer", { answer: option.text }) : option.text}
                          </dt>
                          <dd className="font-semibold tabular-nums">{totals[option.id] ?? 0}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {photos && (
        <section className="mt-12 max-w-2xl">
          <h2 className="text-xl font-semibold">{t("photos")}</h2>
          <p className="mt-2">
            {photos.isPurged
              ? t("photosPurged")
              : `${t("photoCount", { count: photos.count })} ${
                  photos.count && photos.downloadUntil
                    ? t("photosUntil", {
                        date: format.dateTime(new Date(photos.downloadUntil), { dateStyle: "long", timeZone: draft.timezone }),
                      })
                    : ""
                }`}
          </p>
          {photos.count > 0 && (
            <Link href={`/panel/${draft.id}/fotos`} className={`mt-4 ${quietButton}`}>
              {t("seePhotos")}
            </Link>
          )}
        </section>
      )}
    </main>
  );
}
