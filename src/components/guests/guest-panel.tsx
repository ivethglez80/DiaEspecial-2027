"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import type { Answer, Answers, GuestGroup, GuestList, Question, RsvpStatus } from "@/contract/guests";
import { useOrigin } from "@/lib/use-origin";
import { CopyButton } from "../copy-button";
import { TranslateLink } from "../extras/translate-link";
import { primaryButton, quietButton } from "../styles";
import { Badge, DeleteButton } from "../ui";
import { BulkForm } from "./bulk-form";
import { GroupForm } from "./group-form";
import { TableField } from "./table-field";

type Props = GuestList & {
  invitationId: string;
  isPersonalized: boolean;
  /** "/es/i/sofia-tomas/", o vacío si nunca se publicó. */
  linkPath: string | null;
  /** En el idioma de la invitación, con {group} y {link} para completar. */
  shareText: string;
  /** El plan incluye asignar mesas. */
  hasTables: boolean;
  /** El plan incluye traducir. */
  canTranslate: boolean;
};

const FILTERS = ["all", "yes", "no", "pending"] as const;
const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function GuestPanel({ groups, questions, invitationId, isPersonalized, linkPath, shareText, hasTables, canTranslate }: Props) {
  const t = useTranslations("Guests");
  const locale = useLocale();
  const path = `/invitations/${invitationId}/guests`;
  const [form, setForm] = useState<"one" | "many" | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  const count = (status: RsvpStatus) => groups.filter((group) => group.status === status).length;
  const summary = [
    ["coming", t("summary.people", { count: groups.flatMap(({ people }) => people).filter((p) => p.isComing).length })],
    ["declined", t("summary.groups", { count: count("no") })],
    ...(isPersonalized || count("pending")
      ? [["pending", t("summary.seats", { count: groups.reduce((sum, g) => sum + (g.status === "pending" ? g.maxSeats : 0), 0) })] as const]
      : []),
  ] as const;

  const wanted = normalize(search.trim());
  const shown = groups.filter(
    ({ name, people, status }) =>
      (filter === "all" || status === filter) &&
      [name, ...people.map((person) => person.name)].some((value) => normalize(value).includes(wanted)),
  );

  return (
    <>
      {groups.length > 0 && (
        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
          {summary.map(([key, value]) => (
            <div key={key}>
              <dt className="text-sm text-muted">{t(`summary.${key}`)}</dt>
              <dd className="text-xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {isPersonalized && (
          <>
            <button type="button" aria-expanded={form === "one"} onClick={() => setForm("one")} className={primaryButton}>
              {t("add")}
            </button>
            <button type="button" aria-expanded={form === "many"} onClick={() => setForm("many")} className={quietButton}>
              {t("addMany")}
            </button>
          </>
        )}
        {groups.length > 0 && (
          <a href={`/api${path}/export?locale=${locale}`} download className={quietButton}>
            {t("export")}
          </a>
        )}
      </div>

      {form && (
        <div className="mt-6">
          {form === "one" ? (
            <GroupForm path={path} onClose={() => setForm(null)} />
          ) : (
            <BulkForm path={path} onClose={() => setForm(null)} />
          )}
        </div>
      )}

      {groups.length === 0 ? (
        !form && <p className="mt-8 max-w-prose text-muted">{t(isPersonalized ? "emptyPersonalized" : "emptyGeneral")}</p>
      ) : (
        <>
          <div className="mt-10 flex flex-wrap items-end gap-4">
            <div className="min-w-52 flex-1 sm:max-w-sm">
              <label htmlFor="guest-search" className="block text-sm font-medium">
                {t("search")}
              </label>
              <input
                id="guest-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-base"
              />
            </div>
            <div>
              <label htmlFor="guest-filter" className="block text-sm font-medium">
                {t("show")}
              </label>
              <select
                id="guest-filter"
                value={filter}
                onChange={(event) => setFilter(event.target.value as typeof filter)}
                className="mt-1.5 h-11 rounded-lg border border-border bg-background px-3 text-base"
              >
                {FILTERS.map((key) => (
                  <option key={key} value={key}>
                    {t(`filter.${key}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {shown.map((group) => (
              <li key={group.id} className="py-5">
                {editing === group.id ? (
                  <GroupForm path={path} group={group} onClose={() => setEditing(null)} />
                ) : (
                  <GroupRow
                    group={group}
                    questions={questions}
                    path={path}
                    invitationId={invitationId}
                    linkPath={linkPath}
                    shareText={shareText}
                    hasTables={hasTables}
                    canTranslate={canTranslate}
                    onEdit={() => setEditing(group.id)}
                  />
                )}
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="mt-6 text-muted">{t("noMatch")}</p>}
        </>
      )}
    </>
  );
}

function GroupRow({
  group,
  questions,
  path,
  invitationId,
  linkPath,
  shareText,
  hasTables,
  canTranslate,
  onEdit,
}: Pick<Props, "questions" | "invitationId" | "linkPath" | "shareText" | "hasTables" | "canTranslate"> & {
  group: GuestGroup;
  path: string;
  onEdit: () => void;
}) {
  const t = useTranslations("Guests");
  const locale = useLocale();
  const origin = useOrigin();
  const { name, status, people, maxSeats, source } = group;
  const coming = people.filter(({ isComing }) => isComing);
  const arrived = people.filter(({ hasArrived }) => hasArrived);
  const missing = people.filter(({ isComing }) => isComing === false);
  const join = (list: string[]) => new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(list);
  const hasAnswers = [group, ...coming].some(({ answers }) => Object.keys(answers).length > 0);
  const link = linkPath && origin + linkPath + group.token;
  const text = link && shareText.replace("{group}", () => name).replace("{link}", () => link);

  return (
    <article className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-lg font-semibold wrap-anywhere">{name}</h2>
        <Badge quiet={status !== "yes"}>
          {t(`status.${status}`, { count: coming.length, max: maxSeats })}
        </Badge>
      </div>
      {status === "pending" && people.length > 0 && <p>{t("expected", { names: join(people.map((p) => p.name)) })}</p>}
      {coming.length > 0 && (
        <p>
          {t("coming", {
            names: join(
              coming.map((person) =>
                // En la personalizada, quien no estaba en la lista.
                source === "couple" && person.origin === "guest" && people.some((p) => p.origin === "couple")
                  ? t("new", { name: person.name })
                  : person.name,
              ),
            ),
          })}
        </p>
      )}
      {status === "yes" && missing.length > 0 && <p className="text-muted">{t("notComing", { names: join(missing.map((p) => p.name)) })}</p>}
      {arrived.length > 0 && <p>{t("arrived", { names: join(arrived.map((p) => p.name)) })}</p>}
      {group.message && <blockquote className="max-w-prose border-l-2 border-accent pl-3 whitespace-pre-line wrap-anywhere">{group.message}</blockquote>}
      {group.message && canTranslate && <TranslateLink text={group.message} />}
      {hasTables && status !== "no" && <TableField path={`${path}/${group.id}/table`} table={group.table} group={name} />}
      {(group.email || group.phone) && (
        <p className="text-sm text-muted wrap-anywhere">{[group.email, group.phone && `+${group.phone}`].filter(Boolean).join(", ")}</p>
      )}
      {hasAnswers && (
        <details>
          <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">{t("answers")}</summary>
          <div className="space-y-4 pb-2">
            {coming.map((person) => (
              <AnswerList key={person.id} title={person.name} questions={questions} scope="person" answers={person.answers} />
            ))}
            <AnswerList title={name} questions={questions} scope="group" answers={group.answers} />
          </div>
        </details>
      )}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {source === "couple" && text && link && (
          <>
            <a
              href={`https://wa.me/${group.phone ?? ""}?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noopener"
              className={status === "pending" ? primaryButton : quietButton}
            >
              {t("whatsapp")}
            </a>
            <CopyButton value={link} label={t("copy")} copiedLabel={t("copied")} />
          </>
        )}
        {source === "couple" && (
          <button type="button" onClick={onEdit} className={quietButton}>
            {t("edit")}
          </button>
        )}
        <DeleteButton name={name} text={t("deleteText")} path={`${path}/${group.id}`} after={`/panel/${invitationId}/invitados`} />
      </div>
    </article>
  );
}

function AnswerList({
  title,
  questions,
  scope,
  answers,
}: {
  title: string;
  questions: Question[];
  scope: Question["scope"];
  answers: Answers;
}) {
  const t = useTranslations("Invitation.rsvp");
  const given = questions.filter((question) => question.scope === scope && question.id in answers);
  if (given.length === 0) return null;
  const show = ({ options }: Question, answer: Answer | undefined) =>
    typeof answer === "boolean"
      ? t(answer ? "answerYes" : "answerNo")
      : Array.isArray(answer)
        ? answer.map((id) => options.find((option) => option.id === id)?.text).join(", ")
        : answer;
  return (
    <section>
      <h3 className="font-semibold">{title}</h3>
      <dl className="mt-1 space-y-1">
        {given.map((question) => (
          <div key={question.id} className="flex flex-wrap gap-x-2">
            <dt className="text-muted">{question.text}</dt>
            <dd className="font-medium wrap-anywhere">{show(question, answers[question.id])}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
