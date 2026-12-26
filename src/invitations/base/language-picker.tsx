"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import type { InvitationLocale } from "@/contract/invitation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { languages } from "@/i18n/routing";

/** Queda por encima del sobre: se puede elegir el idioma antes de abrirlo. */
export function LanguagePicker({ locales }: { locales: InvitationLocale[] }) {
  const t = useTranslations("Invitation");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  return (
    <div className="absolute top-3 right-3 z-50">
      <select
        aria-label={t("language")}
        value={locale}
        disabled={isPending}
        onChange={(event) => {
          const next = event.target.value as InvitationLocale;
          startTransition(() => router.replace(pathname + location.search, { locale: next, scroll: false }));
        }}
        className="h-11 cursor-pointer rounded-full border border-(--inv-line) bg-(--inv-paper) px-4 text-base text-(--inv-ink)"
      >
        {locales.map((key) => (
          <option key={key} value={key} lang={languages[key].htmlLang}>
            {languages[key].label}
          </option>
        ))}
      </select>
    </div>
  );
}
