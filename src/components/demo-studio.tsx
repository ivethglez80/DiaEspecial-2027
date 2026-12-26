"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { FEATURE_KEYS, type FeatureKey } from "@/contract/invitation";
import { languages, type Locale } from "@/i18n/routing";
import { demoPath } from "@/invitations/demo-path";
import { PREVIEW_MESSAGE } from "@/invitations/preview-bridge";

type TemplateOption = {
  key: string;
  name: string;
  description: string;
  palettes: { key: string; name: string; colors: string[] }[];
};

export function DemoStudio({ templates }: { templates: TemplateOption[] }) {
  const t = useTranslations("Demo");
  const siteLocale = useLocale() as Locale;
  const frame = useRef<HTMLIFrameElement>(null);
  const [templateKey, setTemplateKey] = useState(templates[0].key);
  const [paletteKey, setPaletteKey] = useState(templates[0].palettes[0].key);
  const [language, setLanguage] = useState(siteLocale);
  const [without, setWithout] = useState<FeatureKey[]>([]);

  const template = templates.find(({ key }) => key === templateKey) ?? templates[0];
  const path = demoPath(language, { template: templateKey, palette: paletteKey, without });
  // El marco carga una sola vez; después recibe los cambios por mensaje.
  const [initialPath] = useState(path);

  const send = (
    next: Partial<{
      language: Locale;
      template: string;
      palette: string;
      without: FeatureKey[];
    }>,
  ) => {
    const options = { template: templateKey, palette: paletteKey, without, ...next };
    frame.current?.contentWindow?.postMessage(
      { type: PREVIEW_MESSAGE, path: demoPath(next.language ?? language, options) },
      location.origin,
    );
  };

  return (
    <div className="mt-8 grid gap-10 md:grid-cols-[1fr_390px]">
      <form className="space-y-8" onSubmit={(event) => event.preventDefault()}>
        <Group legend={t("template")}>
          <div className="space-y-2">
            {templates.map(({ key, name, description, palettes }) => (
              <label
                key={key}
                className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-checked:border-accent has-checked:bg-surface"
              >
                <input
                  type="radio"
                  name="template"
                  checked={key === templateKey}
                  onChange={() => {
                    setTemplateKey(key);
                    setPaletteKey(palettes[0].key);
                    send({ template: key, palette: palettes[0].key });
                  }}
                  className="mt-1 size-4 shrink-0 accent-accent"
                />
                <span>
                  <span className="block font-medium">{name}</span>
                  <span className="block text-sm text-muted">{description}</span>
                </span>
              </label>
            ))}
          </div>
        </Group>

        <Group legend={t("palette")}>
          <div className="flex flex-wrap gap-2">
            {template.palettes.map(({ key, name, colors }) => (
              <label
                key={key}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border px-3 has-checked:border-accent has-checked:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="palette"
                  checked={key === paletteKey}
                  onChange={() => {
                    setPaletteKey(key);
                    send({ palette: key });
                  }}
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
        </Group>

        <Group legend={t("language")}>
          <select
            aria-label={t("language")}
            value={language}
            onChange={(event) => {
              const next = event.target.value as Locale;
              setLanguage(next);
              send({ language: next });
            }}
            className="h-11 rounded-lg border border-border bg-surface px-3"
          >
            {Object.entries(languages).map(([key, { label, htmlLang }]) => (
              <option key={key} value={key} lang={htmlLang}>
                {label}
              </option>
            ))}
          </select>
        </Group>

        <Group legend={t("features")}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {FEATURE_KEYS.map((key) => (
              <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={!without.includes(key)}
                  onChange={(event) => {
                    const next = event.target.checked
                      ? without.filter((other) => other !== key)
                      : [...without, key];
                    setWithout(next);
                    send({ without: next });
                  }}
                  className="size-4 accent-accent"
                />
                {t(`feature.${key}`)}
              </label>
            ))}
          </div>
        </Group>
      </form>

      <div>
        <iframe
          ref={frame}
          src={initialPath}
          title={t("preview")}
          allow="autoplay; clipboard-write"
          className="h-[min(780px,85dvh)] w-full rounded-2xl border border-border bg-white"
        />
        <a
          href={path}
          target="_blank"
          className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4"
        >
          {t("fullScreen")}
        </a>
      </div>
    </div>
  );
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">{legend}</legend>
      {children}
    </fieldset>
  );
}
