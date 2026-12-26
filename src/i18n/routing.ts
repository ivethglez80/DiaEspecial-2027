import { defineRouting } from "next-intl/routing";

/**
 * Idiomas del sitio. Para sumar uno: agregarlo acá y crear
 * `src/messages/<codigo>.json`.
 */
export const languages = {
  es: { label: "Español", htmlLang: "es" },
  en: { label: "English", htmlLang: "en" },
  pt: { label: "Português", htmlLang: "pt" },
  it: { label: "Italiano", htmlLang: "it" },
  // Hans = chino simplificado. Ayuda al navegador a elegir los caracteres.
  zh: { label: "简体中文", htmlLang: "zh-Hans" },
} as const;

export type Locale = keyof typeof languages;

export const routing = defineRouting({
  locales: Object.keys(languages) as Locale[],
  defaultLocale: "es",
});
