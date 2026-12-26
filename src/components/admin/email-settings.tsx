"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { settingsInputSchema } from "@/contract/catalog";
import {
  EMAIL_BODY_MAX,
  EMAIL_SUBJECT_MAX,
  EMAIL_TYPES,
  EMAIL_VARIABLES,
  emailTextSchema,
  type AdminEmails,
  type EmailType,
} from "@/contract/emails";
import type { InvitationLocale } from "@/contract/invitation";
import { languages } from "@/i18n/routing";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { SaveErrorMessage, useSave } from "../ui";

const select = "mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-base";

export function EmailSettings({ isConfigured, texts, failed, maxDailyEmails, reminderDays }: AdminEmails) {
  const t = useTranslations("Admin");
  const [type, setType] = useState<EmailType>("rsvpYes");
  const [locale, setLocale] = useState<InvitationLocale>("es");
  const { save, isSaving, error } = useSave();
  const text = texts[type][locale];
  // Acá arriba, porque al guardar por primera vez el formulario se rehace.
  const [saved, setSaved] = useState("");
  const current = `${type}.${locale}`;

  return (
    <div className="max-w-2xl space-y-12">
      {!isConfigured && <p className="rounded-lg bg-liner px-4 py-3">{t("emails.notConfigured")}</p>}

      {failed.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold">{t("emails.failed")}</h2>
          <p className="mt-1 text-muted">{t("emails.failedHint")}</p>
          <ul className="my-4 divide-y divide-border border-y border-border">
            {failed.map((email) => (
              <li key={email.id} className="py-3">
                <p className="font-medium wrap-anywhere">{email.recipient}</p>
                <p className="text-sm text-muted wrap-anywhere">{email.subject}</p>
              </li>
            ))}
          </ul>
          <button type="button" disabled={isSaving} onClick={() => save("POST", "/admin/emails/retry")} className={quietButton}>
            {t("emails.retry")}
          </button>
          <SaveErrorMessage error={error} />
        </section>
      )}

      <section>
        <h2 className="text-xl font-semibold">{t("emails.texts")}</h2>
        <p className="mt-1 text-muted">{t("emails.textsHint")}</p>
        <div className="mt-5 mb-6 grid gap-5 sm:grid-cols-[1fr_12rem]">
          <label className="block text-sm font-medium">
            {t("emails.type")}
            <select value={type} onChange={(event) => setType(event.target.value as EmailType)} className={select}>
              {EMAIL_TYPES.map((key) => (
                <option key={key} value={key}>
                  {t(`email.${key}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            {t("emails.language")}
            <select value={locale} onChange={(event) => setLocale(event.target.value as InvitationLocale)} className={select}>
              {Object.entries(languages).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {/* `key`: al cambiar de email o volver al original, se rehace. */}
        <TextForm
          key={`${current}.${text.isCustom}`}
          type={type}
          locale={locale}
          text={text}
          isSaved={saved === current}
          onSaved={(isSaved) => setSaved(isSaved ? current : "")}
        />
      </section>

      <NumberForm
        name="reminderDays"
        value={reminderDays}
        texts={{ label: t("emails.reminder"), hint: t("emails.reminderHint"), error: t("emails.reminderError"), save: t("emails.reminderSave") }}
      />
      <NumberForm
        name="maxDailyEmails"
        value={maxDailyEmails}
        texts={{ label: t("emails.limit"), hint: t("emails.limitHint"), error: t("emails.limitError"), save: t("emails.limitSave") }}
      />
    </div>
  );
}

function TextForm({
  type,
  locale,
  text,
  isSaved,
  onSaved,
}: {
  type: EmailType;
  locale: InvitationLocale;
  text: AdminEmails["texts"][EmailType][InvitationLocale];
  isSaved: boolean;
  onSaved: (isSaved: boolean) => void;
}) {
  const t = useTranslations("Admin.emails");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [invalid, setInvalid] = useState<string[]>([]);
  const path = `/admin/emails/${type}/${locale}`;
  const variables = EMAIL_VARIABLES[type];
  const errorOf = (field: string) => (invalid.includes(field) ? t("invalid") : undefined);

  return (
    <form
      noValidate
      className="space-y-5"
      onChange={() => onSaved(false)}
      onSubmit={async (event) => {
        event.preventDefault();
        if (isSaving) return;
        const input = emailTextSchema(type).safeParse(Object.fromEntries(new FormData(event.currentTarget)));
        setInvalid(input.success ? [] : input.error.issues.map(({ path }) => String(path[0])));
        if (input.success) onSaved((await save("PUT", path, input.data)) !== null);
      }}
    >
      <TextField name="subject" lang={languages[locale].htmlLang} label={t("subject")} maxLength={EMAIL_SUBJECT_MAX} defaultValue={text.subject} error={errorOf("subject")} />
      <div className="[&_textarea]:min-h-64">
        <TextField multiline name="body" lang={languages[locale].htmlLang} label={t("body")} maxLength={EMAIL_BODY_MAX} defaultValue={text.body} error={errorOf("body")} />
      </div>
      {variables.length > 0 && (
        <p className="text-sm text-muted">
          {t("variables")}{" "}
          <span className="font-medium text-foreground">{variables.map((name) => `{${name}}`).join("  ")}</span>
        </p>
      )}
      <SaveErrorMessage error={error} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {t("save")}
        </button>
        {text.isCustom && (
          <button type="button" disabled={isSaving} onClick={() => {
              onSaved(false);
              void save("DELETE", path);
            }} className={quietButton}>
            {t("restore")}
          </button>
        )}
        <span role="status" className="text-sm text-muted">{isSaved && tCommon("saved")}</span>
      </div>
    </form>
  );
}

function NumberForm({
  name,
  value,
  texts,
}: {
  name: "maxDailyEmails" | "reminderDays";
  value: number;
  texts: { label: string; hint: string; error: string; save: string };
}) {
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [isInvalid, setIsInvalid] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  return (
    <form
      noValidate
      className="space-y-4 border-t border-border pt-8"
      onChange={() => setIsSaved(false)}
      onSubmit={async (event) => {
        event.preventDefault();
        if (isSaving) return;
        const next = new FormData(event.currentTarget).get(name);
        const input = settingsInputSchema.safeParse({ [name]: Number(next || NaN) });
        setIsInvalid(!input.success);
        if (input.success) setIsSaved((await save("PUT", "/admin/settings", input.data)) !== null);
      }}
    >
      <div className="max-w-md">
        <TextField name={name} type="number" inputMode="numeric" min={1} label={texts.label} hint={texts.hint} defaultValue={value} error={isInvalid ? texts.error : undefined} />
      </div>
      <SaveErrorMessage error={error} />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={isSaving} className={quietButton}>
          {texts.save}
        </button>
        <span role="status" className="text-sm text-muted">{isSaved && tCommon("saved")}</span>
      </div>
    </form>
  );
}
