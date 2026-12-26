import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { demoPath } from "@/invitations/demo-path";
import { templateCover, type TemplateManifest } from "@/invitations/types";
import { primaryButton } from "../styles";

/** La solapa de un sobre abierto, con una invitación de verdad para tocar. */
export function Hero({ template, locale }: { template?: TemplateManifest; locale: Locale }) {
  const t = useTranslations("Home");
  const demo = template && demoPath(locale, {
    template: template.key,
    palette: template.palettes[0].key,
    // Sin música: nadie espera sonido en la portada.
    without: ["music"],
  });

  return (
    <section className="relative isolate">
      <div aria-hidden="true" className="envelope-flap absolute inset-0 -z-10 bg-liner" />
      <div className="mx-auto grid w-full max-w-5xl items-center gap-10 px-6 pt-14 pb-28 md:grid-cols-[1fr_20rem] md:pt-20 md:pb-36">
        <div>
          <h1 className="max-w-xl text-4xl leading-[1.08] font-semibold text-balance sm:text-6xl">
            {t("title")}
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8">{t("intro")}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/panel/nueva" className={primaryButton}>
              {t("start")}
            </Link>
            <Link href="/demo" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
              {t("seeTemplates")}
            </Link>
          </div>
        </div>
        {demo && (
          <>
            <iframe
              src={demo}
              title={t("tryIt")}
              loading="lazy"
              className="h-[36rem] w-full rounded-4xl border-8 border-foreground bg-white dark:border-border max-md:hidden"
            />
            <a href={demo} className="mx-auto block w-56 md:hidden">
              <Image
                src={templateCover(template.key)}
                alt={t("tryIt")}
                width={390}
                height={700}
                priority
                className="w-full rounded-3xl border-6 border-foreground dark:border-border"
              />
            </a>
          </>
        )}
      </div>
      <Image
        src="/templates/nikole/seal.webp"
        alt=""
        width={96}
        height={96}
        className="absolute bottom-0 left-1/2 size-20 -translate-x-1/2 translate-y-1/3 object-contain md:size-24"
      />
    </section>
  );
}
