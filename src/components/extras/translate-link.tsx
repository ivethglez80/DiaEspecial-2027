import { useLocale, useTranslations } from "next-intl";
import type { InvitationLocale } from "@/contract/invitation";

type Props = {
  text: string;
  /** Sin esto, lo detecta Google: no se sabe en qué idioma escribió un invitado. */
  from?: InvitationLocale;
  /** Por defecto, el idioma en que se ve el panel. */
  to?: InvitationLocale;
};

const code = (locale: string) => (locale === "zh" ? "zh-CN" : locale);

/** Abre Google Translate con el texto cargado. No usa claves ni tiene costo. */
export function TranslateLink({ text, from, to }: Props) {
  const t = useTranslations("Translations");
  const locale = useLocale();
  const query = new URLSearchParams({ sl: from ? code(from) : "auto", tl: code(to ?? locale), text, op: "translate" });
  return (
    <a
      href={`https://translate.google.com/?${query}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
    >
      {t("google")}
      <span className="sr-only">: {text}</span>
    </a>
  );
}
