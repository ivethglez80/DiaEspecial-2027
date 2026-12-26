import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SessionMenu } from "./auth/session-menu";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeSwitcher } from "./theme-switcher";

export function SiteHeader() {
  const t = useTranslations("Site");

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link href="/" className="font-semibold">
          {t("name")}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <SessionMenu />
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
