"use client";

import { useLocale, useTranslations } from "next-intl";
import { flushSync } from "react-dom";
import { useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { CopyButton } from "@/components/copy-button";
import {
  checkReply,
  NAME_MAX,
  replyInputSchema,
  type Answer,
  type Answers,
  type Question,
} from "@/contract/guests";
import { apiSend } from "@/lib/api-client";
import { participantKey, readStored, replyKey, store } from "@/lib/browser-store";
import { useOrigin } from "@/lib/use-origin";
import { entryPath } from "../entry-path";
import type { RsvpAccess } from "../types";
import { EntryCode } from "./entry-code";

type Member = {
  key: string;
  /** Solo los que cargó la pareja. */
  id?: string;
  name: string;
  isComing: boolean;
  answers: Answers;
};
type Done = { isComing: boolean; names: string[]; token?: string };

/** Confirmar asistencia. Con `slug` vacío es una muestra: no envía nada. */
export function RsvpForm({ rsvp, hosts }: { rsvp: RsvpAccess; hosts: string }) {
  const t = useTranslations("Invitation.rsvp");
  const locale = useLocale();
  const { group, questions, maxSeats, slug } = rsvp;
  const isGeneral = group === null;
  const storageKey = replyKey(slug);
  const origin = useOrigin();
  const savedToken = useSyncExternalStore(
    () => () => {},
    () => (slug && isGeneral ? readStored(storageKey) : null),
    () => null,
  );

  const nextKey = useRef(1);
  const newMember = (): Member => ({ key: `new-${nextKey.current++}`, name: "", isComing: true, answers: {} });
  const [members, setMembers] = useState<Member[]>(() => {
    const known = (group?.people ?? []).map(({ id, name, origin: from, isComing, answers }) => ({
      key: id,
      id: from === "couple" ? id : undefined,
      name,
      isComing: isComing ?? group?.status === "pending",
      answers,
    }));
    return known.length ? known : [{ key: "first", name: "", isComing: true, answers: {} }];
  });
  const [isComing, setIsComing] = useState<boolean | null>(
    group && group.status !== "pending" ? group.status === "yes" : null,
  );
  const [groupAnswers, setGroupAnswers] = useState<Answers>(group?.answers ?? {});
  const [done, setDone] = useState<Done | null>(
    group && group.status !== "pending"
      ? { isComing: group.status === "yes", names: group.people.filter((p) => p.isComing).map((p) => p.name) }
      : null,
  );
  const [invalid, setInvalid] = useState<string[]>([]);
  const [failure, setFailure] = useState<"closed" | "unexpected" | null>(null);
  const [isSending, setIsSending] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const change = (key: string, next: Partial<Member>) =>
    setMembers((current) => current.map((member) => (member.key === key ? { ...member, ...next } : member)));
  const personQuestions = questions.filter(({ scope }) => scope === "person");
  const groupQuestions = questions.filter(({ scope }) => scope === "group");
  const coming = members.filter((member) => member.isComing).length;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending || isComing === null) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim() || undefined;
    const name = isGeneral ? members[0].name.trim() || undefined : undefined;
    const people = members.map(({ id, isComing: comes, answers, ...member }) => ({
      id,
      name: member.name.trim(),
      isComing: comes,
      answers: comes ? answers : {},
    }));
    const raw = {
      isComing,
      name,
      email: text("email"),
      message: text("message"),
      people: isComing ? people : [],
      answers: isComing ? groupAnswers : {},
    };
    const parsed = replyInputSchema.safeParse(raw);
    const found = [
      ...(parsed.success ? [] : parsed.error.issues.map(({ path }) => path.join("."))),
      ...checkReply(raw, { questions, maxSeats, isGeneral }),
    ];
    setInvalid(found);
    setFailure(null);
    if (!parsed.success || found.length) {
      const first = [...form.elements].find((element) =>
        found.includes(element.getAttribute("name") ?? ""),
      );
      (first as HTMLElement | undefined)?.focus();
      return;
    }

    let token = rsvp.token;
    if (slug) {
      setIsSending(true);
      const path = `/public/invitations/${slug}/replies`;
      // Si ya participó con su nombre, completa eso: regalos y fotos siguen siendo suyos.
      const known = token ?? (isGeneral ? readStored(participantKey(slug)) : null);
      let result = await (known
        ? apiSend("PUT", `${path}/${known}`, parsed.data)
        : apiSend("POST", path, parsed.data));
      if (!token && known && !result.ok && result.error === "missing") result = await apiSend("POST", path, parsed.data);
      setIsSending(false);
      if (!result.ok) {
        setFailure(result.error === "conflict" || result.error === "missing" ? "closed" : "unexpected");
        return;
      }
      token = (result.data as { token: string }).token;
      // Sin permiso para guardar, igual ve su link en pantalla.
      if (isGeneral) {
        store(storageKey, token);
        // Desde acá ya respondió: otra persona en este celular empieza de cero.
        store(participantKey(slug), null);
      }
    }
    const names = people.filter((person) => isComing && person.isComing).map((person) => person.name);
    // Ya mismo: el formulario es mucho más alto que el agradecimiento.
    flushSync(() => setDone({ isComing, names, token }));
    box.current?.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }

  const entryToken = done?.token ?? rsvp.token ?? "";
  const linkOf = (token: string) => `/${locale}/i/${slug}/${token}`;
  const names = new Intl.ListFormat(locale, { type: "conjunction" }).format(done?.names ?? []);

  return (
    <div ref={box} tabIndex={-1} className="mt-6 outline-none!">
      {done ? (
        <div className="space-y-4">
          <p role="status" className="text-xl font-semibold">
            {t(done.isComing ? "doneYes" : "doneNo")}
          </p>
          {done.names.length > 0 && <p>{t("coming", { count: done.names.length, names })}</p>}
          {!slug && <p>{t("sample")}</p>}
          {done.isComing && rsvp.hasEntryCode && origin && (
            <figure className="space-y-3">
              <EntryCode value={origin + entryPath(locale, entryToken)} label={t("entryLabel")} />
              <figcaption>{t("entry")}</figcaption>
            </figure>
          )}
          {isGeneral && slug && done.token ? (
            <p>
              {t("keepLink")}
              <br />
              <a href={linkOf(done.token)} className="wrap-anywhere underline underline-offset-4">
                {origin + linkOf(done.token)}
              </a>
              <br />
              <InvitationCopy value={origin + linkOf(done.token)} />
            </p>
          ) : (
            !rsvp.isClosed && (
              <button type="button" onClick={() => setDone(null)} className="inv-button" data-variant="quiet">
                {t("change")}
              </button>
            )
          )}
        </div>
      ) : rsvp.isClosed ? (
        <p>{t("closed")}</p>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-7 text-left">
          {savedToken && (
            <p>
              {t("already")}{" "}
              <a href={linkOf(savedToken)} className="underline underline-offset-4">
                {t("seeReply")}
              </a>
            </p>
          )}
          <fieldset className="grid gap-3">
            <legend className="sr-only">{t("title")}</legend>
            {[true, false].map((value) => (
              <label key={String(value)} className="inv-choice">
                <input
                  type="radio"
                  name="isComing"
                  checked={isComing === value}
                  onChange={() => setIsComing(value)}
                />
                {t(value ? "yes" : "no")}
              </label>
            ))}
          </fieldset>

          {isComing !== null && (
            <>
              {isGeneral && (
                <Field
                  name="name"
                  label={t("name")}
                  autoComplete="name"
                  maxLength={NAME_MAX}
                  // En el link general, la primera persona es quien responde.
                  value={members[0].name}
                  onChange={(event) => change(members[0].key, { name: event.target.value })}
                  error={invalid.includes("name") ? t("errors.required") : undefined}
                />
              )}

              {isComing && (
                <fieldset>
                  <legend className="mb-3 text-xl font-semibold">{t("who")}</legend>
                  <ul className="space-y-6">
                    {members.map((member, index) => {
                      const isMe = isGeneral && index === 0;
                      const prefix = `people.${index}`;
                      return (
                        <li key={member.key} className="space-y-4 border-t border-(--inv-line) pt-4">
                          {member.id ? (
                            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                              <input
                                type="checkbox"
                                name="people"
                                checked={member.isComing}
                                onChange={(event) => change(member.key, { isComing: event.target.checked })}
                                className="size-5 shrink-0 accent-(--inv-accent)"
                              />
                              {member.name}
                            </label>
                          ) : isMe ? (
                            <p className="font-semibold">{member.name || t("you")}</p>
                          ) : (
                            <Field
                              name={`${prefix}.name`}
                              label={t("person")}
                              maxLength={NAME_MAX}
                              value={member.name}
                              onChange={(event) => change(member.key, { name: event.target.value })}
                              error={invalid.includes(`${prefix}.name`) ? t("errors.required") : undefined}
                            />
                          )}
                          {member.isComing &&
                            personQuestions.map((question) => (
                              <QuestionField
                                key={question.id}
                                name={`${prefix}.answers.${question.id}`}
                                question={question}
                                value={member.answers[question.id]}
                                isInvalid={invalid.includes(`${prefix}.answers.${question.id}`)}
                                onChange={(answer) =>
                                  change(member.key, { answers: { ...member.answers, [question.id]: answer } })
                                }
                              />
                            ))}
                          {!member.id && !isMe && members.length > 1 && (
                            <button
                              type="button"
                              aria-label={member.name ? `${t("remove")} ${member.name}` : t("remove")}
                              onClick={() => setMembers(members.filter((other) => other !== member))}
                              className="min-h-11 cursor-pointer underline underline-offset-4"
                            >
                              {t("remove")}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  {coming < maxSeats && (
                    <button
                      type="button"
                      onClick={() => setMembers([...members, newMember()])}
                      className="inv-button mt-5"
                      data-variant="quiet"
                    >
                      {t("add")}
                    </button>
                  )}
                  {invalid.includes("people") && <FieldError>{t("errors.people", { count: maxSeats })}</FieldError>}
                </fieldset>
              )}

              {isComing &&
                groupQuestions.map((question) => (
                  <QuestionField
                    key={question.id}
                    name={`answers.${question.id}`}
                    question={question}
                    value={groupAnswers[question.id]}
                    isInvalid={invalid.includes(`answers.${question.id}`)}
                    onChange={(answer) => setGroupAnswers((current) => ({ ...current, [question.id]: answer }))}
                  />
                ))}

              <Field
                name="email"
                type="email"
                label={t(isGeneral ? "email" : "emailOptional")}
                hint={t("emailHint")}
                autoComplete="email"
                defaultValue={group?.email ?? undefined}
                error={invalid.includes("email") ? t("errors.email") : undefined}
              />
              <Field multiline name="message" label={t("message")} maxLength={500} defaultValue={group?.message ?? undefined} />
              <p className="text-base">{t("privacy", { hosts })}</p>
              {failure && <FieldError>{t(`errors.${failure}`)}</FieldError>}
              <button type="submit" disabled={isSending} className="inv-button w-full disabled:cursor-wait disabled:opacity-60">
                {t("submit")}
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}

function InvitationCopy({ value }: { value: string }) {
  const t = useTranslations("Guests");
  return <CopyButton value={value} label={t("copy")} copiedLabel={t("copied")} />;
}

function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="inv-error mt-1.5 text-base">
      {children}
    </p>
  );
}

function Field({
  name,
  label,
  hint,
  error,
  multiline,
  ...input
}: Omit<React.ComponentProps<"input">, "id"> & {
  name: string;
  label: ReactNode;
  hint?: string;
  error?: string;
  multiline?: boolean;
}) {
  const id = `rsvp-${name}`;
  const Control = (multiline ? "textarea" : "input") as "input";
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <Control
        {...input}
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={`inv-field ${multiline ? "min-h-28" : ""}`}
      />
      {error ? (
        <FieldError id={`${id}-note`}>{error}</FieldError>
      ) : (
        hint && (
          <p id={`${id}-note`} className="mt-1.5 text-base">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function QuestionField({
  name,
  question,
  value,
  isInvalid,
  onChange,
}: {
  name: string;
  question: Question;
  value: Answer | undefined;
  isInvalid: boolean;
  onChange: (answer: Answer) => void;
}) {
  const t = useTranslations("Invitation.rsvp");
  const label = (
    <>
      {question.text}{" "}
      {!question.isRequired && <span className="font-normal">{t("optional")}</span>}
    </>
  );
  if (question.type === "text") {
    return (
      <Field
        name={name}
        label={label}
        maxLength={300}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        error={isInvalid ? t("errors.required") : undefined}
      />
    );
  }
  const chosen = Array.isArray(value) ? value : [];
  const { allowMultiple } = question;
  const options =
    question.type === "yesNo"
      ? [true, false].map((answer) => ({
          id: String(answer),
          text: t(answer ? "answerYes" : "answerNo"),
          isChosen: value === answer,
          choose: () => onChange(answer),
        }))
      : question.options.map(({ id, text }) => ({
          id,
          text,
          isChosen: chosen.includes(id),
          choose: () =>
            onChange(
              !allowMultiple ? [id] : chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id],
            ),
        }));
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-1 flex flex-wrap gap-x-6">
        {options.map(({ id, text, isChosen, choose }) => (
          <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2.5">
            <input
              type={allowMultiple ? "checkbox" : "radio"}
              name={name}
              checked={isChosen}
              onChange={choose}
              className="size-5 shrink-0 accent-(--inv-accent)"
            />
            {text}
          </label>
        ))}
      </div>
      {isInvalid && <FieldError>{t("errors.choose")}</FieldError>}
    </fieldset>
  );
}
