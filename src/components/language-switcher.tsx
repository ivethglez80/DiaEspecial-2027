"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { languages, routing, type Locale } from "@/i18n/routing";

export function LanguageSwitcher() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function changeLanguage(next: Locale) {
    // Mantiene la página, los filtros (?a=b) y la sección (#c).
    const { search, hash } = window.location;
    startTransition(() => {
      router.replace(`${pathname}${search}${hash}`, { locale: next });
    });
  }

  return (
    <select
      aria-label={t("label")}
      value={locale}
      disabled={isPending}
      onChange={(event) => changeLanguage(event.target.value as Locale)}
      className="h-10 cursor-pointer rounded-lg border border-border bg-surface px-3 text-sm text-foreground disabled:opacity-60"
    >
      {routing.locales.map((code) => (
        <option key={code} value={code} lang={languages[code].htmlLang}>
          {languages[code].label}
        </option>
      ))}
    </select>
  );
}
