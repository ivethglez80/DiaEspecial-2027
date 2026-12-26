"use client";

import { useTranslations } from "next-intl";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const t = useTranslations("Error");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-24">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="mt-3 text-muted">{t("message")}</p>
      <button
        type="button"
        onClick={retry}
        className="mt-8 h-11 cursor-pointer rounded-lg bg-accent px-5 font-medium text-accent-foreground"
      >
        {t("retry")}
      </button>
    </main>
  );
}
