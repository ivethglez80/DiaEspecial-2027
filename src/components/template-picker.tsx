"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import type { TemplateOption } from "@/invitations/catalog";

/** Elige modelo y colores. Al cambiar de modelo, vuelve a sus colores iniciales. */
export function TemplatePicker({
  templates,
  template,
  palette,
  onChange,
}: {
  templates: TemplateOption[];
  template: string;
  palette: string;
  onChange: (template: string, palette: string) => void;
}) {
  const t = useTranslations("Demo");
  const id = useId();
  const current = templates.find(({ key }) => key === template) ?? templates[0];

  return (
    <>
      <fieldset>
        <legend className="mb-3 font-semibold">{t("template")}</legend>
        <div className="space-y-2">
          {templates.map(({ key, name, description, palettes }) => (
            <label
              key={key}
              className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-checked:border-accent has-checked:bg-surface"
            >
              <input
                type="radio"
                name={`${id}-template`}
                checked={key === template}
                onChange={() => onChange(key, palettes[0].key)}
                className="mt-1 size-4 shrink-0 accent-accent"
              />
              <span>
                <span className="block font-medium">{name}</span>
                <span className="block text-sm text-muted">{description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 font-semibold">{t("palette")}</legend>
        <div className="flex flex-wrap gap-2">
          {current?.palettes.map(({ key, name, colors }) => (
            <label
              key={key}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border px-3 has-checked:border-accent has-checked:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name={`${id}-palette`}
                checked={key === palette}
                onChange={() => onChange(template, key)}
                className="sr-only"
              />
              <span aria-hidden="true" className="flex -space-x-1.5">
                {colors.map((color) => (
                  <span
                    key={color}
                    style={{ backgroundColor: color }}
                    className="size-5 rounded-full border border-background"
                  />
                ))}
              </span>
              {name}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
