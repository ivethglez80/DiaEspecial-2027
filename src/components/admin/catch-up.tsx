"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { primaryButton } from "../styles";
import { SaveErrorMessage, useSave } from "../ui";

export type Tasks = { emails: number; drafts: number };

/** Nada corre solo: los avisos con fecha y los borradores vencidos salen con este botón. */
export function CatchUp({ tasks }: { tasks: Tasks }) {
  const t = useTranslations("Admin.catchUp");
  const { save, isSaving, error } = useSave();
  const [isDone, setIsDone] = useState(false);
  const { emails, drafts } = tasks;
  const isPending = emails + drafts > 0;

  return (
    <section className="mt-8 rounded-2xl bg-surface p-6">
      <h2 className="text-xl font-semibold">{t("title")}</h2>
      <div role="status">
        {isPending ? (
          <ul className="mt-2 space-y-1">
            {emails > 0 && <li>{t("emails", { count: emails })}</li>}
            {drafts > 0 && <li>{t("drafts", { count: drafts })}</li>}
          </ul>
        ) : (
          <p className="mt-2">{t("nothing")}</p>
        )}
        {isPending && isDone && <p className="mt-2 max-w-prose text-muted">{t("remaining")}</p>}
      </div>
      {isPending && (
        <button
          type="button"
          disabled={isSaving}
          onClick={async () => setIsDone((await save("POST", "/admin/tasks")) !== null)}
          className={`${primaryButton} mt-5`}
        >
          {isSaving ? t("running") : t("run")}
        </button>
      )}
      <p className="mt-4 max-w-prose text-sm text-muted">{t("hint")}</p>
      <div className="mt-3 empty:hidden">
        <SaveErrorMessage error={error} />
      </div>
    </section>
  );
}
