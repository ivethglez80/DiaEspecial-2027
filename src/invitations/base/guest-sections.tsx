"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState, type FormEvent, type ReactNode } from "react";
import { MAX_ENTRIES, MAX_RESERVATIONS, MAX_SONGS } from "@/contract/extras";
import type { FeatureContent } from "@/contract/invitation";
import type { SectionProps } from "../types";
import { useGuest } from "./guest-provider";

// Donde los invitados participan: regalos, quiz, canciones, firmas y mesa.

/** Hace algo como invitado y lleva la cuenta de cómo salió. */
function useAction() {
  const { act } = useGuest();
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  async function run(...request: Parameters<typeof act>) {
    setIsBusy(true);
    setFailure(null);
    const result = await act(...request);
    setIsBusy(false);
    if (result && !result.ok) setFailure(result.code ?? "unexpected");
    return result?.ok ?? false;
  }
  return { run, isBusy, failure };
}

function Failure({ code, known }: { code: string | null; known?: Record<string, string> }) {
  const t = useTranslations("Invitation.guest");
  if (!code) return null;
  return (
    <p role="alert" className="inv-error mt-4">
      {known?.[code] ?? t("unexpected")}
    </p>
  );
}

/** Aviso para quien no puede participar: muestra, o sin el link de su grupo. */
function Notice() {
  const t = useTranslations("Invitation.guest");
  const { isSample, isOutsider, isCopy } = useGuest();
  if (isCopy || (!isSample && !isOutsider)) return null;
  return <p className="mt-4">{t(isSample ? "sample" : "groupOnly")}</p>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="inv-section">
      <h2 className="inv-title">{title}</h2>
      {children}
    </section>
  );
}

const plainButton = "min-h-11 cursor-pointer text-base underline underline-offset-4 disabled:opacity-60";

export function Gifts({ content }: SectionProps<FeatureContent<"gifts">>) {
  const t = useTranslations("Invitation.gifts");
  const { extras, isSample, isOutsider } = useGuest();
  const { run, isBusy, failure } = useAction();
  if (!extras.gifts) return null;
  return (
    <Section title={t("title")}>
      <p className="mt-3 text-pretty whitespace-pre-line">{content.message ?? t("intro")}</p>
      <Notice />
      <Failure code={failure} known={{ taken: t("taken"), too_many_gifts: t("tooMany", { max: MAX_RESERVATIONS }) }} />
      <ul className="mt-6 divide-y divide-(--inv-line) border-y border-(--inv-line) text-left">
        {extras.gifts.map(({ id, name, description, link, imageUrl, status }) => (
          <li key={id} className="flex gap-4 py-5">
            {imageUrl && (
              <Image
                src={imageUrl}
                alt=""
                width={200}
                height={200}
                unoptimized
                className={`size-22 shrink-0 object-cover ${status === "taken" ? "opacity-50" : ""}`}
              />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="leading-snug font-semibold wrap-anywhere">{name}</h3>
              {description && <p className="text-base text-pretty">{description}</p>}
              {link && status !== "taken" && (
                <a href={link} target="_blank" rel="noopener" aria-label={t("seeOf", { name })} className="flex min-h-11 w-fit items-center text-base underline underline-offset-4">
                  {t("see")}
                </a>
              )}
              {status === "taken" ? (
                <p className="mt-1 text-base">{t("reserved")}</p>
              ) : status === "mine" ? (
                <p className="mt-1">
                  <span className="block font-semibold">{t("mine")}</span>
                  <button type="button" disabled={isBusy} onClick={() => run("DELETE", `/gifts/${id}`)} className={plainButton}>
                    {t("release")}
                  </button>
                </p>
              ) : (
                !isOutsider && (
                  <button
                    type="button"
                    disabled={isSample || isBusy}
                    aria-label={t("reserveOf", { name })}
                    onClick={() => run("PUT", `/gifts/${id}`)}
                    className="inv-button mt-2 disabled:cursor-default disabled:opacity-60"
                  >
                    {t("reserve")}
                  </button>
                )
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Quiz() {
  const t = useTranslations("Invitation.quiz");
  const { extras, isSample, isOutsider } = useGuest();
  const { run, isBusy, failure } = useAction();
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [isIncomplete, setIsIncomplete] = useState(false);
  if (!extras.quiz) return null;
  const { questions, result } = extras.quiz;
  const shown = result ? questions.filter(({ id }) => id in result.answers) : questions;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const isComplete = questions.every(({ id }) => chosen[id]);
    setIsIncomplete(!isComplete);
    if (isComplete) await run("POST", "/quiz", { answers: chosen });
  }

  return (
    <Section title={t("title")}>
      <div role="status">
        {result && <p className="mt-3 text-xl font-semibold">{t("score", { score: result.score, total: result.total })}</p>}
      </div>
      <Notice />
      <form onSubmit={submit} className="mt-6 space-y-8 text-left">
        {shown.map(({ id, text, options }) => (
          <fieldset key={id}>
            <legend className="mb-3 text-xl leading-snug font-semibold text-pretty">{text}</legend>
            {result ? (
              <ul className="space-y-1">
                {options.map((option) => {
                  const { chosenId, correctId } = result.answers[id];
                  const marks = [
                    ...(option.id === correctId ? [t("right")] : []),
                    ...(option.id === chosenId ? [t("yours")] : []),
                  ];
                  return (
                    <li key={option.id} className={option.id === correctId ? "font-semibold" : ""}>
                      {option.text}
                      {marks.length > 0 && ` (${marks.join(", ")})`}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="space-y-2.5">
                {options.map((option) => (
                  <label key={option.id} className="inv-choice">
                    <input
                      type="radio"
                      name={`quiz.${id}`}
                      disabled={isOutsider}
                      checked={chosen[id] === option.id}
                      onChange={() => setChosen({ ...chosen, [id]: option.id })}
                    />
                    {option.text}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        ))}
        {!result && !isOutsider && (
          <div>
            <button type="submit" disabled={isSample || isBusy} className="inv-button disabled:cursor-default disabled:opacity-60">
              {t("submit")}
            </button>
            {isIncomplete && (
              <p role="alert" className="inv-error mt-3">
                {t("incomplete")}
              </p>
            )}
            <Failure code={failure} />
          </div>
        )}
      </form>
    </Section>
  );
}

export function Songs() {
  const t = useTranslations("Invitation.songs");
  const { extras, isSample, isOutsider, isCopy } = useGuest();
  const { run, isBusy, failure } = useAction();
  if (!extras.songs) return null;
  const { isOpen, items } = extras.songs;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (name: string) => String(data.get(name) ?? "").trim() || undefined;
    const title = read("song");
    if (title && (await run("POST", "/songs", { title, artist: read("artist") }))) form.reset();
  }

  return (
    <Section title={t("title")}>
      {!isCopy && <p className="mt-3 text-pretty">{isOpen ? t("intro") : t("closed")}</p>}
      <Notice />
      {isOpen && !isOutsider && (
        <form onSubmit={submit} className="mt-6 space-y-4 text-left">
          <label className="block font-semibold">
            {t("song")}
            <input name="song" required maxLength={100} className="inv-field font-normal" />
          </label>
          <label className="block font-semibold">
            {t("artist")}
            <input name="artist" maxLength={80} className="inv-field font-normal" />
          </label>
          <button type="submit" disabled={isSample || isBusy} className="inv-button disabled:cursor-default disabled:opacity-60">
            {t("add")}
          </button>
        </form>
      )}
      <Failure code={failure} known={{ too_many: t("tooMany", { max: MAX_SONGS }), closed: t("closed") }} />
      {items.length > 0 && (
        <ul className="mt-8 space-y-4 text-left">
          {items.map(({ id, title, artist, author, isMine }) => (
            <li key={id}>
              <p className="leading-snug wrap-anywhere">
                <span className="font-semibold">{title}</span>
                {artist && `, ${artist}`}
              </p>
              <p className="text-base wrap-anywhere">{t("by", { name: author })}</p>
              {isMine && (
                <button type="button" disabled={isBusy} aria-label={t("removeOf", { name: title })} onClick={() => run("DELETE", `/songs/${id}`)} className={plainButton}>
                  {t("remove")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function Guestbook() {
  const t = useTranslations("Invitation.guestbook");
  const { extras, isSample, isOutsider } = useGuest();
  const { run, isBusy, failure } = useAction();
  if (!extras.guestbook) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const text = String(new FormData(form).get("entry") ?? "").trim();
    if (text && (await run("POST", "/entries", { text }))) form.reset();
  }

  return (
    <Section title={t("title")}>
      <Notice />
      {!isOutsider && (
        <form onSubmit={submit} className="mt-4 space-y-4 text-left">
          <label className="block font-semibold">
            {t("text")}
            <textarea name="entry" required rows={3} maxLength={500} className="inv-field font-normal" />
          </label>
          <p className="text-base">{t("visible")}</p>
          <button type="submit" disabled={isSample || isBusy} className="inv-button disabled:cursor-default disabled:opacity-60">
            {t("submit")}
          </button>
        </form>
      )}
      <Failure code={failure} known={{ too_many: t("tooMany", { max: MAX_ENTRIES }) }} />
      {extras.guestbook.length > 0 && (
        <ul className="mt-8 space-y-6 text-left">
          {extras.guestbook.map(({ id, text, author, isMine }) => (
            <li key={id}>
              <blockquote className="text-pretty whitespace-pre-line wrap-anywhere">{text}</blockquote>
              <p className="mt-1 font-semibold wrap-anywhere">{author}</p>
              {isMine && (
                <button type="button" disabled={isBusy} onClick={() => run("DELETE", `/entries/${id}`)} className={plainButton}>
                  {t("remove")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/** Aparece cuando la pareja le asignó una mesa al grupo. */
export function Table() {
  const t = useTranslations("Invitation.seating");
  const { extras } = useGuest();
  if (!extras.table) return null;
  return (
    <Section title={t("title")}>
      <p className="mt-3 text-2xl font-semibold wrap-anywhere">{extras.table}</p>
    </Section>
  );
}
