"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { draftFeature, type Draft } from "@/contract/draft";
import { publishInputSchema, SLUG_MAX, suggestSlug } from "@/contract/order";
import { Link } from "@/i18n/navigation";
import { useOrigin } from "@/lib/use-origin";
import { CopyButton } from "../copy-button";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { SaveErrorMessage, useSave } from "../ui";

export function PublishPanel({ draft, isComplete }: { draft: Draft; isComplete: boolean }) {
  const t = useTranslations("Publish");
  const tGuests = useTranslations("Guests");
  const format = useFormatter();
  const origin = useOrigin();
  const { save, isSaving, error } = useSave();
  const [now] = useState(() => Date.now());
  const [isInvalid, setIsInvalid] = useState(false);
  const path = `/invitations/${draft.id}/publication`;
  const payPath = `/panel/${draft.id}/pagar`;
  const { publication } = draft;

  if (draft.payment === "review") return <p className="mt-6 text-muted">{t("afterReview")}</p>;
  if (draft.payment === "unpaid") {
    return (
      <div className="mt-6">
        <p className="mb-4 text-muted">{t("payFirst")}</p>
        <Link href={payPath} className={primaryButton}>
          {t("goToPay")}
        </Link>
      </div>
    );
  }

  const day = (iso: string) =>
    format.dateTime(new Date(iso), { dateStyle: "long", timeZone: draft.timezone });
  const endsBeforeEvent =
    publication && draft.eventAt && publication.expiresAt < draft.eventAt;
  const willEndBeforeEvent =
    draft.eventAt && Date.parse(draft.eventAt) > now + draft.plan.validityDays * 86_400_000;
  const upgrade = (
    <Link href={payPath} className="inline-flex min-h-11 items-center underline underline-offset-4">
      {t("upgrade")}
    </Link>
  );

  if (publication?.isPublished) {
    const url = `${origin}/${draft.locale}/i/${publication.slug}`;
    const rsvp = draftFeature(draft, "rsvp");
    // Con cupos, el link que sirve para confirmar es el de cada grupo.
    const isPerGroup = draft.guestMode === "personalized" && rsvp.included && rsvp.enabled;
    const names = draft.hosts?.map(({ name }) => name).join(" & ");
    return (
      <section className="mt-6 rounded-xl bg-liner p-6">
        <h3 className="text-xl font-semibold">{t("published")}</h3>
        <p className="mt-3">
          <a href={url} target="_blank" className="font-medium wrap-anywhere underline underline-offset-4">
            {url}
          </a>
        </p>
        <p className="mt-2">{t("onlineUntil", { date: day(publication.expiresAt) })}</p>
        {endsBeforeEvent && <p className="mt-2 font-medium text-danger">{t("endsBefore")}</p>}
        {isPerGroup && <p className="mt-2">{tGuests("personalized")}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {isPerGroup ? (
            <Link href={`/panel/${draft.id}/invitados`} className={primaryButton}>
              {t("sendToGroups")}
            </Link>
          ) : (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${names}: ${url}`)}`}
              target="_blank"
              rel="noopener"
              className={primaryButton}
            >
              {t("whatsapp")}
            </a>
          )}
          <CopyButton value={url} label={t("copy")} copiedLabel={t("copied")} />
          <button
            type="button"
            disabled={isSaving}
            onClick={() => save("DELETE", path)}
            className="min-h-11 cursor-pointer px-2 underline underline-offset-4 disabled:opacity-60"
          >
            {t("unpublish")}
          </button>
        </div>
        <div className="mt-2">{upgrade}</div>
        <SaveErrorMessage error={error} />
      </section>
    );
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const slug = String(new FormData(event.currentTarget).get("slug")).trim().toLowerCase();
    const input = publishInputSchema.safeParse({ slug });
    setIsInvalid(!input.success);
    if (input.success) await save("PUT", path, input.data);
  }

  return (
    <form noValidate onSubmit={publish} className="mt-6 space-y-5">
      <TextField
        name="slug"
        label={t("address")}
        hint={`${origin}/${draft.locale}/i/…`}
        maxLength={SLUG_MAX}
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={publication?.slug ?? suggestSlug(draft.hosts?.map(({ name }) => name) ?? [])}
        error={isInvalid ? t("invalidAddress") : error === "invalid" ? t("taken") : undefined}
      />
      <p className="text-sm text-muted">
        {publication
          ? t("onlineUntil", { date: day(publication.expiresAt) })
          : t("startsNow", { days: draft.plan.validityDays })}
      </p>
      {(publication ? endsBeforeEvent : willEndBeforeEvent) && (
        <p className="font-medium text-danger">{t(publication ? "endsBefore" : "willEndBefore")}</p>
      )}
      {!isComplete && <p>{t("completeFirst")}</p>}
      {error !== "invalid" && <SaveErrorMessage error={error} />}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={isSaving || !isComplete} className={isComplete ? primaryButton : quietButton}>
          {t("publish")}
        </button>
        {upgrade}
      </div>
    </form>
  );
}
