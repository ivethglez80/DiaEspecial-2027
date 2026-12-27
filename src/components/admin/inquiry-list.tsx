"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { Inquiry } from "@/contract/inquiries";
import { languages, type Locale } from "@/i18n/routing";
import { quietButton } from "../styles";
import { Badge, DeleteButton, SaveErrorMessage, useSave } from "../ui";

export function InquiryList({ inquiries }: { inquiries: Inquiry[] }) {
  return (
    <ul className="mt-6 divide-y divide-border border-y border-border">
      {inquiries.map((inquiry) => (
        <InquiryRow key={inquiry.id} inquiry={inquiry} />
      ))}
    </ul>
  );
}

function InquiryRow({ inquiry }: { inquiry: Inquiry }) {
  const { id, code, kind, name, email, message, locale, isSpam, isDone, createdAt } = inquiry;
  const t = useTranslations("Admin.inquiries");
  const format = useFormatter();
  const { save, isSaving, error } = useSave();
  const update = (data: Partial<Pick<Inquiry, "isDone" | "isSpam">>) => save("PUT", `/admin/inquiries/${id}`, data);
  const subject = encodeURIComponent(`Día Especial (${code})`);

  return (
    <li className="py-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="text-lg font-semibold wrap-anywhere">{name}</h2>
        {kind === "withdrawal" && <Badge>{t("withdrawal")}</Badge>}
      </div>
      <p className="text-sm text-muted">
        {t("received", {
          date: format.dateTime(new Date(createdAt), {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "America/Argentina/Buenos_Aires",
          }),
          language: languages[locale as Locale]?.label ?? locale,
          code,
        })}
      </p>
      <p className="mt-1 wrap-anywhere">{email}</p>
      {message && <p className="mt-3 max-w-prose whitespace-pre-wrap wrap-anywhere">{message}</p>}
      {kind === "withdrawal" && !isDone && <p className="mt-3 max-w-prose font-medium">{t("withdrawalHint")}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!isSpam && (
          <a href={`mailto:${encodeURIComponent(email)}?subject=${subject}`} className={quietButton}>
            {t("reply")}
          </a>
        )}
        {!isSpam && (
          <button type="button" disabled={isSaving} onClick={() => update({ isDone: !isDone })} className={quietButton}>
            {t(isDone ? "reopen" : "done")}
          </button>
        )}
        {kind === "contact" && (
          <button type="button" disabled={isSaving} onClick={() => update({ isSpam: !isSpam })} className={quietButton}>
            {t(isSpam ? "notSpam" : "markSpam")}
          </button>
        )}
        <DeleteButton name={name} title={t("deleteTitle", { name })} text={t("deleteText")} path={`/admin/inquiries/${id}`} />
      </div>
      <div className="mt-3 empty:hidden">
        <SaveErrorMessage error={error} />
      </div>
    </li>
  );
}
