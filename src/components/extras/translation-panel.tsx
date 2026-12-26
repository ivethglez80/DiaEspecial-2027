"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { TRANSLATION_MAX, type Translation, type TranslationList } from "@/contract/extras";
import { LOCALES, type InvitationLocale } from "@/contract/invitation";
import { languages } from "@/i18n/routing";
import { primaryButton, quietButton } from "../styles";
import { Checkbox, SaveErrorMessage, useSave } from "../ui";
import { TranslateLink } from "./translate-link";

type Props = TranslationList & {
  invitationId: string;
  /** El idioma en que escribió la pareja. */
  original: InvitationLocale;
  /** Idiomas que suma el plan. */
  max: number;
  isEnabled: boolean;
};

export function TranslationPanel({ locales, invitationId, original, max, isEnabled }: Props) {
  const t = useTranslations("Translations");
  const path = `/invitations/${invitationId}`;
  const { save, isSaving, error } = useSave();
  const chosen = locales.map(({ locale }) => locale);
  const [wanted, setWanted] = useState<InvitationLocale | null>(null);
  const current = locales.find(({ locale }) => locale === wanted) ?? locales[0];

  const choose = (locale: InvitationLocale, isOn: boolean) =>
    save("PUT", `${path}/features/translation`, {
      enabled: isEnabled,
      content: { locales: isOn ? [...chosen, locale] : chosen.filter((other) => other !== locale) },
    });

  return (
    <div className="mt-8 max-w-4xl space-y-10">
      <fieldset>
        <legend className="text-lg font-semibold">{t("choose", { count: max })}</legend>
        <p className="mt-1 text-sm text-muted">{t("original", { language: languages[original].label })}</p>
        <div className="mt-3 flex flex-wrap gap-x-8">
          {LOCALES.filter((locale) => locale !== original).map((locale) => (
            <Checkbox
              key={locale}
              label={<span lang={languages[locale].htmlLang}>{languages[locale].label}</span>}
              checked={chosen.includes(locale)}
              disabled={isSaving || (!chosen.includes(locale) && chosen.length >= max)}
              onChange={(event) => choose(locale, event.target.checked)}
            />
          ))}
        </div>
        <SaveErrorMessage error={error} />
      </fieldset>

      {current && (
        <section>
          {locales.length > 1 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {locales.map(({ locale }) => (
                <button
                  key={locale}
                  type="button"
                  lang={languages[locale].htmlLang}
                  aria-pressed={locale === current.locale}
                  onClick={() => setWanted(locale)}
                  className={`${quietButton} aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-foreground`}
                >
                  {languages[locale].label}
                </button>
              ))}
            </div>
          )}
          <LanguageForm
            key={current.locale}
            locale={current.locale}
            original={original}
            texts={current.texts}
            path={`${path}/translations/${current.locale}`}
          />
        </section>
      )}
    </div>
  );
}

function LanguageForm({
  locale,
  original,
  texts,
  path,
}: {
  locale: InvitationLocale;
  original: InvitationLocale;
  texts: Translation[];
  path: string;
}) {
  const t = useTranslations("Translations");
  const { save, isSaving, error } = useSave();
  /** Lo escrito acá y todavía sin guardar, por texto original. */
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [isSaved, setIsSaved] = useState(false);
  const { label, htmlLang } = languages[locale];
  const valueOf = ({ source, text }: Translation) => edits[source] ?? text;
  const missing = texts.filter((text) => !text.text).length;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const sent = texts.map((text) => ({ source: text.source, text: valueOf(text) }));
    setIsSaved(false);
    if (await save("PUT", path, { texts: sent })) setIsSaved(true);
  }

  if (texts.length === 0) return <p className="text-muted">{t("noTexts")}</p>;
  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold" lang={htmlLang}>
          {label}
        </h2>
        <p className="mt-1 text-muted">{missing ? t("pending", { count: missing }) : t("complete")}</p>
        <p className="mt-3 max-w-prose text-sm text-muted">{t("hint")}</p>
      </div>

      <ul className="divide-y divide-border border-y border-border">
        {texts.map((text, index) => (
          <li key={text.source} className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-2">
            <p id={`source-${index}`} lang={languages[original].htmlLang} className="whitespace-pre-line wrap-anywhere">
              {text.source}
            </p>
            <div>
              <textarea
                aria-labelledby={`source-${index}`}
                lang={htmlLang}
                rows={Math.min(6, Math.ceil(text.source.length / 45) + 1)}
                maxLength={TRANSLATION_MAX}
                value={valueOf(text)}
                onChange={(event) => {
                  setEdits({ ...edits, [text.source]: event.target.value });
                  setIsSaved(false);
                }}
                className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-base"
              />
              <TranslateLink text={text.source} from={original} to={locale} />
            </div>
          </li>
        ))}
      </ul>
      <p className="max-w-prose text-sm text-muted">{t("saveHint")}</p>
      <SaveErrorMessage error={error} />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {t("save")}
        </button>
        <p role="status">{isSaved && t("saved")}</p>
      </div>
    </form>
  );
}
