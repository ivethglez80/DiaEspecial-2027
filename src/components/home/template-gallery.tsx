import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { demoPath } from "@/invitations/demo-path";
import { templateCover, type TemplateManifest } from "@/invitations/types";

export function TemplateGallery({ templates, locale }: { templates: TemplateManifest[]; locale: Locale }) {
  const t = useTranslations("Home.templates");
  return (
    <ul className="mt-8 grid gap-10 sm:grid-cols-2">
      {templates.map(({ key, name, description, palettes }) => (
        <li key={key} className="flex gap-5">
          <Image
            src={templateCover(key)}
            alt=""
            width={390}
            height={700}
            sizes="160px"
            className="w-28 shrink-0 self-start rounded-2xl border border-border min-[400px]:w-36 sm:w-40"
          />
          <div className="min-w-0 wrap-anywhere">
            <h3 className="text-2xl font-semibold">{name}</h3>
            <p className="mt-2 text-muted">{description[locale]}</p>
            <p className="mt-5 mb-1 text-sm">{t("open")}</p>
            <ul>
              {palettes.map((palette) => (
                <li key={palette.key}>
                  <a
                    href={demoPath(locale, { template: key, palette: palette.key, without: [] })}
                    aria-label={`${name}, ${palette.name[locale]}`}
                    className="flex min-h-11 items-center gap-2.5 underline-offset-4 hover:underline"
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: palette.colors.accent }}
                      className="size-5 rounded-full border border-border"
                    />
                    {palette.name[locale]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}
