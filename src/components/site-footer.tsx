import { useTranslations } from "next-intl";

export function SiteFooter() {
  const t = useTranslations("Site");

  return (
    <footer className="border-t border-border">
      <p className="mx-auto w-full max-w-5xl px-6 py-6 text-sm text-muted">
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
