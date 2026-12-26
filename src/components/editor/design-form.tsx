"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { localize, transferPrice, type Plan } from "@/contract/catalog";
import type { DesignInput, Draft } from "@/contract/draft";
import { FEATURE_KEYS } from "@/contract/invitation";
import { languages, type Locale } from "@/i18n/routing";
import type { TemplateOption } from "@/invitations/catalog";
import { formatPesos } from "@/lib/money";
import { primaryButton } from "../styles";
import { TemplatePicker } from "../template-picker";
import { SaveErrorMessage, useSave } from "../ui";

export type DesignOptions = {
  plans: Plan[];
  templates: TemplateOption[];
  discount: number;
};

export function DesignForm({
  options: { plans, templates, discount },
  draft,
  initialPlanId,
  submitLabel,
  conflict,
  onSaved,
}: {
  options: DesignOptions;
  draft?: Draft;
  initialPlanId?: string;
  submitLabel: string;
  conflict?: string;
  onSaved: (id: string) => void;
}) {
  const t = useTranslations("Editor");
  const tPlans = useTranslations("Admin.plans");
  const tDemo = useTranslations("Demo");
  const format = useFormatter();
  const locale = useLocale();
  const { save, isSaving, error } = useSave();

  const [design, setDesign] = useState<DesignInput>(() => {
    const plan =
      draft?.plan ??
      plans.find(({ id }) => id === initialPlanId) ??
      plans.find(({ isFeatured }) => isFeatured) ?? plans[0];
    return {
      planId: plan.id,
      template: draft?.template ?? templates[0].key,
      palette: draft?.palette ?? templates[0].palettes[0].key,
      locale: draft?.locale ?? locale,
      guestMode: draft?.guestMode ?? plan.guestModes[0],
    };
  });
  const change = (next: Partial<DesignInput>) => setDesign({ ...design, ...next });
  const plan = plans.find(({ id }) => id === design.planId) ?? plans[0];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const saved = draft
      ? await save("PUT", `/invitations/${draft.id}/design`, design)
      : await save("POST", "/invitations", design);
    if (saved) onSaved((saved.data as { id: string }).id);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <fieldset>
        <legend className="mb-3 font-semibold">{t("plan")}</legend>
        <div className="space-y-2">
          {plans.map((option) => (
            <label
              key={option.id}
              className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-checked:border-accent has-checked:bg-surface"
            >
              <input
                type="radio"
                name="plan"
                checked={option.id === plan.id}
                onChange={() =>
                  change({
                    planId: option.id,
                    guestMode: option.guestModes.includes(design.guestMode)
                      ? design.guestMode
                      : option.guestModes[0],
                  })
                }
                className="mt-1 size-4 shrink-0 accent-accent"
              />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap justify-between gap-x-4 font-medium">
                  <span className="wrap-anywhere">{localize(option.name, locale)}</span>
                  <span className="tabular-nums">{formatPesos(format, option.priceCents)}</span>
                </span>
                <span className="block text-sm text-muted">
                  {localize(option.description, locale)}
                </span>
                {option.id === plan.id && (
                  <span className="mt-2 block text-sm">
                    {format.list(
                      FEATURE_KEYS.filter((key) => key in option.features).map((key) =>
                        tDemo(`feature.${key}`),
                      ),
                    )}
                    <span className="mt-1 block text-muted">
                      {t("days", { days: option.validityDays })}{" "}
                      {discount > 0 &&
                        `${tPlans("byTransfer", {
                          price: formatPesos(format, transferPrice(option.priceCents, discount)),
                        })}.`}
                    </span>
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <TemplatePicker
        templates={templates}
        template={design.template}
        palette={design.palette}
        onChange={(template, palette) => change({ template, palette })}
      />

      <div>
        <label htmlFor="invitation-locale" className="mb-3 block font-semibold">
          {tDemo("language")}
        </label>
        <select
          id="invitation-locale"
          value={design.locale}
          onChange={(event) => change({ locale: event.target.value as Locale })}
          className="h-11 rounded-lg border border-border bg-surface px-3"
        >
          {Object.entries(languages).map(([key, { label, htmlLang }]) => (
            <option key={key} value={key} lang={htmlLang}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="mb-1 font-semibold">{t("guestMode")}</legend>
        {plan.guestModes.map((mode) => (
          <label key={mode} className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5">
            <input
              type="radio"
              name="guestMode"
              checked={mode === design.guestMode}
              onChange={() => change({ guestMode: mode })}
              className="size-4 shrink-0 accent-accent"
            />
            <span>
              {tPlans(`guestMode.${mode}`)}
              <span className="block text-sm text-muted">{tPlans(`guestMode.${mode}Hint`)}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <SaveErrorMessage error={error} conflict={conflict} />
      <button type="submit" disabled={isSaving} className={primaryButton}>
        {submitLabel}
      </button>
    </form>
  );
}
