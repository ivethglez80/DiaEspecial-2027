import type { Locale } from "@/i18n/routing";
import type { TemplateManifest } from "./types";

/** Un modelo como se muestra en listas y selectores. */
export const templateOption = (
  { key, name, description, palettes }: TemplateManifest,
  locale: Locale,
) => ({
  key,
  name,
  description: description[locale],
  palettes: palettes.map((palette) => ({
    key: palette.key,
    name: palette.name[locale],
    colors: [palette.colors.accent, palette.colors.soft, palette.colors.metal],
  })),
});

export type TemplateOption = ReturnType<typeof templateOption>;
