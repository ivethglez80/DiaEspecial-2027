"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { FEATURE_KEYS, type FeatureKey } from "@/contract/invitation";
import { languages, type Locale } from "@/i18n/routing";
import type { TemplateOption } from "@/invitations/catalog";
import { demoPath } from "@/invitations/demo-path";
import { PREVIEW_MESSAGE } from "@/invitations/preview-bridge";
import { TemplatePicker } from "./template-picker";

export function DemoStudio({ templates }: { templates: TemplateOption[] }) {
  const t = useTranslations("Demo");
  const siteLocale = useLocale() as Locale;
  const frame = useRef<HTMLIFrameElement>(null);
  const [templateKey, setTemplateKey] = useState(templates[0].key);
  const [paletteKey, setPaletteKey] = useState(templates[0].palettes[0].key);
  const [language, setLanguage] = useState(siteLocale);
  const [without, setWithout] = useState<FeatureKey[]>([]);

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
        <TemplatePicker
          templates={templates}
          template={templateKey}
          palette={paletteKey}
          onChange={(template, palette) => {
            setTemplateKey(template);
            setPaletteKey(palette);
            send({ template, palette });
          }}
        />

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
