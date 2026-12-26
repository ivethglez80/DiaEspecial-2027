"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { groupInputSchema, MAX_NEW_GROUPS, type GroupInput } from "@/contract/guests";
import { cleanPhone } from "@/lib/phone";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { SaveErrorMessage, useSave } from "../ui";

/** "Familia Pérez, 4, 5491122334455", o las mismas columnas desde Excel. */
function parseLine(line: string) {
  const [name = "", seats = "", phone = ""] = line.split(/[\t;,]/).map((part) => part.trim());
  return groupInputSchema.safeParse({
    name,
    maxSeats: seats ? Number(seats) : 1,
    phone: cleanPhone(phone),
    email: null,
    people: [],
  });
}

export function BulkForm({ path, onClose }: { path: string; onClose: () => void }) {
  const t = useTranslations("Guests");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [problem, setProblem] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const groups: GroupInput[] = [];
    const wrong: number[] = [];
    String(new FormData(event.currentTarget).get("groups"))
      .split(/\r?\n/)
      .forEach((line, index) => {
        if (!line.trim()) return;
        const group = parseLine(line);
        if (group.success) groups.push(group.data);
        else wrong.push(index + 1);
      });
    const found = wrong.length
      ? t("many.lines", { count: wrong.length, lines: wrong.slice(0, 10).join(", ") })
      : groups.length === 0
        ? t("many.empty")
        : groups.length > MAX_NEW_GROUPS
          ? t("many.tooMany", { max: MAX_NEW_GROUPS })
          : undefined;
    setProblem(found);
    if (!found && (await save("POST", path, groups))) onClose();
  }

  return (
    <form noValidate onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border p-5">
      <TextField
        multiline
        name="groups"
        label={t("many.label")}
        hint={t("many.hint")}
        placeholder={t("many.example")}
        error={problem}
      />
      <SaveErrorMessage error={error} conflict={t("tooMany")} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {t("many.save")}
        </button>
        <button type="button" onClick={onClose} className={quietButton}>
          {tCommon("cancel")}
        </button>
      </div>
    </form>
  );
}
