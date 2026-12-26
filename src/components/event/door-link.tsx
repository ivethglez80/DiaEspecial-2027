"use client";

import { useLocale, useTranslations } from "next-intl";
import { useOrigin } from "@/lib/use-origin";
import { CopyButton } from "../copy-button";
import { primaryButton, quietButton } from "../styles";
import { SaveErrorMessage, useSave } from "../ui";

/** El link secreto para quien recibe. Va detrás del #: no llega a los registros. */
export function DoorLink({ token, path }: { token: string | null; path: string }) {
  const t = useTranslations("Entry");
  const locale = useLocale();
  const origin = useOrigin();
  const { save, isSaving, error } = useSave();
  const link = token && `${origin}/${locale}/ingreso#${token}`;

  return (
    <div className="mt-6 space-y-4">
      {link && (
        <>
          <p className="rounded-lg bg-surface px-4 py-3 wrap-anywhere">{link}</p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(t("share", { link }))}`}
              target="_blank"
              rel="noopener"
              className={primaryButton}
            >
              {t("whatsapp")}
            </a>
            <a href={link} target="_blank" className={quietButton}>
              {t("open")}
            </a>
            <CopyButton value={link} label={t("copy")} copiedLabel={t("copied")} />
          </div>
          <p className="max-w-prose text-sm text-muted">{t("renewHint")}</p>
        </>
      )}
      <button
        type="button"
        disabled={isSaving}
        onClick={() => save("POST", `${path}/door`)}
        className={link ? quietButton : primaryButton}
      >
        {t(link ? "renew" : "create")}
      </button>
      <SaveErrorMessage error={error} />
    </div>
  );
}
