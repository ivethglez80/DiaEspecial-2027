"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { quietButton } from "../styles";
import { SaveErrorMessage, useSave } from "../ui";

/** La mesa de un grupo: un número o un nombre. */
export function TableField({ path, table, group }: { path: string; table: string | null; group: string }) {
  const t = useTranslations("Guests");
  const { save, isSaving, error } = useSave();
  const [value, setValue] = useState(table ?? "");
  const isChanged = value.trim() !== (table ?? "");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (isChanged && !isSaving) void save("PUT", path, { table: value.trim() || null });
      }}
      className="space-y-2"
    >
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-3 text-sm font-medium">
          {t("table")}
          <input
            aria-label={t("tableOf", { name: group })}
            value={value}
            maxLength={40}
            onChange={(event) => setValue(event.target.value)}
            className="h-11 w-40 rounded-lg border border-border bg-background px-3 text-base font-normal"
          />
        </label>
        {isChanged && (
          <button type="submit" disabled={isSaving} className={quietButton}>
            {t("saveTable")}
          </button>
        )}
      </div>
      <SaveErrorMessage error={error} />
    </form>
  );
}
