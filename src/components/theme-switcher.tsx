"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeTheme, themes, type Theme } from "./theme";

const icons: Record<Theme, React.ReactNode> = {
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  dark: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
};

export function ThemeSwitcher() {
  const t = useTranslations("Theme");
  const current = useSyncExternalStore<Theme | null>(
    subscribeTheme,
    getTheme,
    () => null,
  );

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="flex h-10 items-center rounded-lg border border-border bg-surface p-1"
    >
      {themes.map((theme) => (
        <button
          key={theme}
          type="button"
          aria-label={t(theme)}
          title={t(theme)}
          aria-pressed={current === theme}
          onClick={() => setTheme(theme)}
          className="grid size-8 cursor-pointer place-items-center rounded-md text-muted transition-colors hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-4"
          >
            {icons[theme]}
          </svg>
        </button>
      ))}
    </div>
  );
}
