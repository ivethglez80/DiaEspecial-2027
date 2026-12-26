"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import {
  featureLimits,
  GUEST_MODES,
  PLAN_EMAILS,
  PLAN_TEXT_MAX,
  planInputSchema,
  REQUIRED_EMAILS,
  transferPrice,
  type Plan,
  type PlanFeatures,
} from "@/contract/catalog";
import { FEATURE_KEYS, type FeatureKey } from "@/contract/invitation";
import { Link, useRouter } from "@/i18n/navigation";
import { languages, type Locale } from "@/i18n/routing";
import { formatPesos } from "@/lib/money";
import { TextField } from "../text-field";
import { primaryButton, quietButton } from "../styles";
import { Checkbox, Group, SaveErrorMessage, useSave } from "../ui";

const LIST = "/admin/planes";
const otherLocales = (Object.keys(languages) as Locale[]).filter((locale) => locale !== "es");

export function PlanForm({ plan, discount }: { plan?: Plan; discount: number }) {
  const t = useTranslations("Admin");
  const tCommon = useTranslations("Common");
  const tFeature = useTranslations("Demo.feature");
  const format = useFormatter();
  const router = useRouter();
  const { save, isSaving, error } = useSave();
  const [invalid, setInvalid] = useState<string[]>([]);
  const [pesos, setPesos] = useState(plan ? String(plan.priceCents / 100) : "");
  const [features, setFeatures] = useState<Set<FeatureKey>>(
    () => new Set(Object.keys(plan?.features ?? {}) as FeatureKey[]),
  );

  const priceCents = Number.isInteger(Number(pesos)) && pesos !== "" ? Number(pesos) * 100 : NaN;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim() || undefined;
    const number = (name: string) => Number(text(name) ?? NaN);
    const localized = (field: string) =>
      Object.fromEntries(Object.keys(languages).map((locale) => [locale, text(`${field}.${locale}`)]));

    const input = planInputSchema.safeParse({
      name: localized("name"),
      description: localized("description"),
      priceCents,
      validityDays: number("validityDays"),
      guestModes: data.getAll("guestModes"),
      isFeatured: data.has("isFeatured"),
      isActive: data.has("isActive"),
      features: Object.fromEntries(
        [...features].map((key) => [
          key,
          Object.fromEntries(
            Object.keys(featureLimits[key] ?? {}).map((limit) => [
              limit,
              number(`features.${key}.${limit}`),
            ]),
          ),
        ]),
      ) as PlanFeatures,
      emails: data.getAll("emails"),
    });

    if (!input.success) {
      const paths = input.error.issues.map(({ path }) => path.join("."));
      setInvalid(paths);
      const first = [...form.elements].find(
        (element) => element instanceof HTMLElement && paths.includes(element.getAttribute("name") ?? ""),
      );
      (first as HTMLElement | undefined)?.focus();
      return;
    }
    setInvalid([]);
    const saved = plan
      ? await save("PUT", `/admin/plans/${plan.id}`, input.data)
      : await save("POST", "/admin/plans", input.data);
    if (saved) router.push(LIST);
  }

  const errorOf = (path: string, key: string, values?: Record<string, number>) =>
    invalid.includes(path) ? t(`plans.errors.${key}` as "plans.errors.name", values) : undefined;

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-8 max-w-2xl space-y-8">
      <div className="space-y-5">
        <TextField
          name="name.es"
          label={t("plans.name")}
          defaultValue={plan?.name.es}
          maxLength={PLAN_TEXT_MAX.name}
          error={errorOf("name.es", "name")}
        />
        <TextField
          multiline
          name="description.es"
          label={t("plans.description")}
          defaultValue={plan?.description.es}
          maxLength={PLAN_TEXT_MAX.description}
          error={errorOf("description.es", "description")}
        />
        <details className="rounded-lg border border-border px-4">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium">
            {t("plans.translations")}
          </summary>
          <p className="text-sm text-muted">{t("plans.translationsHint")}</p>
          <div className="space-y-6 py-4">
            {otherLocales.map((locale) => (
              <fieldset key={locale} className="space-y-3">
                <legend lang={languages[locale].htmlLang} className="mb-2 font-medium">
                  {languages[locale].label}
                </legend>
                <TextField
                  name={`name.${locale}`}
                  lang={languages[locale].htmlLang}
                  label={t("plans.name")}
                  defaultValue={plan?.name[locale]}
                  maxLength={PLAN_TEXT_MAX.name}
                />
                <TextField
                  multiline
                  name={`description.${locale}`}
                  lang={languages[locale].htmlLang}
                  label={t("plans.description")}
                  defaultValue={plan?.description[locale]}
                  maxLength={PLAN_TEXT_MAX.description}
                />
              </fieldset>
            ))}
          </div>
        </details>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            name="priceCents"
            type="number"
            inputMode="numeric"
            min={1}
            label={t("plans.price")}
            value={pesos}
            onChange={(event) => setPesos(event.target.value)}
            hint={
              discount > 0 && priceCents > 0
                ? t("plans.byTransfer", {
                    price: formatPesos(format, transferPrice(priceCents, discount)),
                  })
                : undefined
            }
            error={errorOf("priceCents", "price")}
          />
          <TextField
            name="validityDays"
            type="number"
            inputMode="numeric"
            min={1}
            label={t("plans.validity")}
            defaultValue={plan?.validityDays}
            hint={t("plans.validityHint")}
            error={errorOf("validityDays", "validity")}
          />
        </div>
      </div>

      <Group legend={t("plans.features")} hint={t("plans.featuresHint")}>
        <div className="grid gap-x-6 sm:grid-cols-2">
          {FEATURE_KEYS.map((key) => (
            <div key={key}>
              <Checkbox
                label={tFeature(key)}
                checked={features.has(key)}
                onChange={(event) => {
                  const next = new Set(features);
                  if (event.target.checked) next.add(key);
                  else next.delete(key);
                  setFeatures(next);
                }}
              />
              {features.has(key) &&
                Object.entries(featureLimits[key] ?? {}).map(([limit, { min, max, initial }]) => {
                  const name = `features.${key}.${limit}`;
                  return (
                    <div key={limit} className="mb-3 ml-7 max-w-44">
                      <TextField
                        name={name}
                        type="number"
                        inputMode="numeric"
                        min={min}
                        max={max}
                        label={t(`plans.limit.${key}.${limit}` as "plans.limit.gallery.photos")}
                        defaultValue={plan?.features[key]?.[limit] ?? initial}
                        error={errorOf(name, "limit", { min, max })}
                      />
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </Group>

      <Group
        legend={t("plans.guestModes")}
        hint={t("plans.guestModesHint")}
        error={errorOf("guestModes", "guestModes")}
      >
        {GUEST_MODES.map((mode) => (
          <Checkbox
            key={mode}
            name="guestModes"
            value={mode}
            defaultChecked={plan ? plan.guestModes.includes(mode) : mode === "general"}
            label={t(`plans.guestMode.${mode}`)}
            hint={t(`plans.guestMode.${mode}Hint`)}
          />
        ))}
      </Group>

      <Group legend={t("plans.emails")} hint={t("plans.emailsHint")}>
        {PLAN_EMAILS.map((email) => (
          <Checkbox
            key={email}
            name="emails"
            value={email}
            defaultChecked={plan?.emails.includes(email)}
            label={t(`email.${email}`)}
          />
        ))}
        <p className="mt-4 text-sm font-medium">{t("plans.requiredEmails")}</p>
        <ul className="mt-1 list-disc pl-5 text-sm text-muted">
          {REQUIRED_EMAILS.map((email) => (
            <li key={email}>{t(`email.${email}`)}</li>
          ))}
        </ul>
      </Group>

      <Group legend={t("plans.visibility")}>
        <Checkbox
          name="isActive"
          defaultChecked={plan?.isActive ?? false}
          label={t("plans.isActive")}
          hint={t("plans.isActiveHint")}
        />
        <Checkbox
          name="isFeatured"
          defaultChecked={plan?.isFeatured}
          label={t("plans.isFeatured")}
          hint={t("plans.isFeaturedHint")}
        />
      </Group>

      <SaveErrorMessage error={error} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {t("plans.save")}
        </button>
        <Link href={LIST} className={quietButton}>
          {tCommon("cancel")}
        </Link>
      </div>
    </form>
  );
}
