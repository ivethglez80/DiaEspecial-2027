import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SessionMenu } from "./auth/session-menu";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeSwitcher } from "./theme-switcher";

export function SiteHeader() {
  const t = useTranslations("Site");

  return (
    <header className="border-b border-border">
      {/* La ley pide que esté a simple vista al entrar (Disp. 954/2025). */}
      <div className="bg-surface">
        <p className="mx-auto w-full max-w-5xl px-6 text-right text-sm">
          <Link href="/arrepentimiento" className="inline-flex min-h-9 items-center underline underline-offset-4">
            {t("page.withdrawal")}
          </Link>
        </p>
      </div>
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-2 gap-y-3 px-6 py-4">
        <Link href="/" className="mr-auto font-(family-name:--font-display) text-xl font-semibold">
          {t("name")}
        </Link>
        <SessionMenu />
        {/* En el celular baja a un segundo renglón. */}
        <div className="flex items-center gap-2 max-sm:w-full">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
