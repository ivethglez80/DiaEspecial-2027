"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { groupInputSchema, NAME_MAX, type GuestGroup } from "@/contract/guests";
import { MAX_SEATS } from "@/contract/invitation";
import { cleanPhone } from "@/lib/phone";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { SaveErrorMessage, useSave } from "../ui";

/** Alta y edición de un grupo de la modalidad personalizada. */
export function GroupForm({ path, group, onClose }: { path: string; group?: GuestGroup; onClose: () => void }) {
  const t = useTranslations("Guests.form");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [invalid, setInvalid] = useState<string[]>([]);
  const nextKey = useRef(1);
  const [people, setPeople] = useState<{ key: string; id?: string; name: string }[]>(() =>
    (group?.people ?? [])
      .filter(({ origin }) => origin === "couple")
      .map(({ id, name }) => ({ key: id, id, name })),
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const input = groupInputSchema.safeParse({
      name: text("name"),
      maxSeats: Number(text("maxSeats") || NaN),
      phone: cleanPhone(text("phone")),
      email: text("email") || null,
      people: people.map(({ id, name }) => ({ id, name })),
    });
    const paths = input.success ? [] : input.error.issues.map(({ path }) => path.join("."));
    setInvalid(paths);
    if (!input.success) {
      const first = [...form.elements].find((element) => paths.includes(element.getAttribute("name") ?? ""));
      (first as HTMLElement | undefined)?.focus();
      return;
    }
    const saved = group
      ? await save("PUT", `${path}/${group.id}`, input.data)
      : await save("POST", path, [input.data]);
    if (saved) onClose();
  }

  const errorOf = (field: string, key: "name" | "seats" | "phone" | "email" | "person") =>
    invalid.includes(field) ? t(`errors.${key}`) : undefined;

  return (
    <form noValidate onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border p-5">
      <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
        <TextField name="name" label={t("name")} hint={t("nameHint")} maxLength={NAME_MAX} defaultValue={group?.name} error={errorOf("name", "name")} />
        <TextField name="maxSeats" type="number" inputMode="numeric" min={1} max={MAX_SEATS} label={t("seats")} defaultValue={group?.maxSeats ?? 2} error={errorOf("maxSeats", "seats")} />
        </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="phone" type="tel" label={t("phone")} hint={t("phoneHint")} defaultValue={group?.phone ?? undefined} error={errorOf("phone", "phone")} />
        <TextField name="email" type="email" label={t("email")} defaultValue={group?.email ?? undefined} error={errorOf("email", "email")} />
      </div>
      <fieldset>
        <legend className="font-medium">{t("people")}</legend>
        <p className="mt-1 text-sm text-muted">{t("peopleHint")}</p>
        <ul className="mt-4 space-y-4 empty:hidden">
          {people.map((person, index) => (
            <li key={person.key} className="flex items-start gap-2">
              <div className="flex-1">
                <TextField
                  name={`people.${index}.name`}
                  label={t("person", { number: index + 1 })}
                  maxLength={NAME_MAX}
                  value={person.name}
                  onChange={(event) =>
                    setPeople(people.map((other) => (other === person ? { ...person, name: event.target.value } : other)))
                  }
                  error={errorOf(`people.${index}.name`, "person")}
                />
              </div>
              <button
                type="button"
                aria-label={t("removePerson", { number: index + 1 })}
                onClick={() => setPeople(people.filter((other) => other !== person))}
                className="mt-6.5 grid size-11 cursor-pointer place-items-center rounded-lg text-xl text-muted hover:bg-surface hover:text-foreground"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        {invalid.includes("people") && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {t("errors.people")}
          </p>
        )}
        {people.length < MAX_SEATS && (
          <button
            type="button"
            onClick={() => setPeople([...people, { key: `new-${nextKey.current++}`, name: "" }])}
            className={`${quietButton} mt-4`}
          >
            {t("addPerson")}
          </button>
        )}
      </fieldset>
      <SaveErrorMessage error={error} conflict={group && t("seatsTaken")} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {t("save")}
        </button>
        <button type="button" onClick={onClose} className={quietButton}>
          {tCommon("cancel")}
        </button>
      </div>
    </form>
  );
}
