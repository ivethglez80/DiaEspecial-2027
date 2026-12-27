import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const pages = [
  { href: "/contacto", key: "contact" },
  { href: "/terminos", key: "terms" },
  { href: "/privacidad", key: "privacy" },
  { href: "/arrepentimiento", key: "withdrawal" },
] as const;

export function SiteFooter() {
  const t = useTranslations("Site");

  return (
    <footer className="border-t border-border">
      <nav aria-label={t("pages")} className="mx-auto w-full max-w-5xl px-6 pt-4 text-sm">
        <ul className="flex flex-wrap gap-x-6">
          {pages.map(({ href, key }) => (
            <li key={href}>
              <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {t(`page.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mx-auto w-full max-w-5xl px-6 pt-2 pb-6 text-sm text-muted">
        {t.rich("credit", {
          link: (chunks) => (
            <a
              href="https://www.codigo27.com.ar/"
              target="_blank"
              rel="noopener"
              className="text-foreground underline underline-offset-4 hover:text-accent"
            >
              {chunks}
            </a>
          ),
        })}
      </p>
    </footer>
  );
}
