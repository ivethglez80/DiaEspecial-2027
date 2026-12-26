"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { Contributions } from "@/contract/extras";
import { quietButton } from "../styles";
import { DeleteButton, SaveErrorMessage, useSave } from "../ui";
import { TranslateLink } from "./translate-link";

/** Canciones pedidas y firmas del libro. */
export function ContributionPanel({
  songs,
  entries,
  invitationId,
  canTranslate,
  songsNotice,
  entriesNotice,
}: Contributions & { invitationId: string; canTranslate: boolean; songsNotice: ReactNode; entriesNotice: ReactNode }) {
  const t = useTranslations("Contributions");
  const path = `/invitations/${invitationId}`;
  const { save, isSaving, error } = useSave();
  return (
    <div className="mt-10 max-w-3xl space-y-14">
      <section>
        <h2 className="text-xl font-semibold">{t("entries")}</h2>
        {entriesNotice}
        <SaveErrorMessage error={error} />
        {entries.length === 0 ? (
          <p className="mt-4 text-muted">{t("noEntries")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {entries.map(({ id, text, author, isHidden }) => (
              <li key={id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <blockquote className={`whitespace-pre-line wrap-anywhere ${isHidden ? "text-muted" : ""}`}>{text}</blockquote>
                  <p className="mt-1 text-sm font-medium wrap-anywhere">{author}</p>
                  {isHidden && <p className="text-sm text-muted">{t("hidden")}</p>}
                  {canTranslate && <TranslateLink text={text} />}
                </div>
                <button
                  type="button"
                  disabled={isSaving}
                  aria-label={t(isHidden ? "showOf" : "hideOf", { name: author })}
                  onClick={() => save("PUT", `${path}/entries/${id}`, { isHidden: !isHidden })}
                  className={quietButton}
                >
                  {t(isHidden ? "show" : "hide")}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">{t("songs")}</h2>
        {songsNotice}
        {songs.length === 0 ? (
          <p className="mt-4 text-muted">{t("noSongs")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {songs.map(({ id, title, artist, author }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="font-medium wrap-anywhere">{artist ? `${title}, ${artist}` : title}</p>
                  <p className="text-sm text-muted wrap-anywhere">{author}</p>
                </div>
                <DeleteButton name={title} text={t("deleteSong")} path={`${path}/songs/${id}`} after={`/panel/${invitationId}/mensajes`} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
