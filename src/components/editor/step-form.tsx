"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { primaryButton } from "../styles";
import { SaveErrorMessage, useSave } from "../ui";

export type StepProps = { id: string; onSaved: () => void };
export type StepErrorKey =
  | "required" | "date" | "link" | "duration" | "alias" | "photos" | "music" | "items" | "seats" | "one";
/** Texto del error de un campo, si lo tiene. */
export type ErrorOf = (path: string, key?: StepErrorKey) => string | undefined;

/** Lee un campo de texto: vacío es `undefined`. */
export type ReadText = (name: string) => string | undefined;

/**
 * Formulario de un paso: valida con el mismo esquema que el back y guarda.
 * Los campos se llaman `<prefix>.<ruta en el esquema>`.
 */
export function StepForm({
  prefix,
  path,
  schema,
  read,
  wrap = (data) => data,
  onSaved,
  isBusy = false,
  children,
}: {
  prefix: string;
  path: string;
  schema: z.ZodType;
  read: (text: ReadText) => unknown;
  /** Cómo se envía lo ya validado. */
  wrap?: (data: unknown) => unknown;
  onSaved: () => void;
  isBusy?: boolean;
  children: (errorOf: ErrorOf) => ReactNode;
}) {
  const t = useTranslations("Editor");
  const { save, isSaving, error } = useSave();
  const [invalid, setInvalid] = useState<string[]>([]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || isBusy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = schema.safeParse(
      read((name) => String(data.get(`${prefix}.${name}`) ?? "").trim() || undefined),
    );
    if (!input.success) {
      const paths = input.error.issues.map((issue) => issue.path.join("."));
      setInvalid(paths);
      const names = paths.map((path) => `${prefix}.${path}`);
      const first = [...form.elements].find((element) =>
        names.includes(element.getAttribute("name") ?? ""),
      );
      (first as HTMLElement | undefined)?.focus();
      return;
    }
    setInvalid([]);
    if (await save("PUT", path, wrap(input.data))) onSaved();
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      {children((path, key = "required") =>
        invalid.includes(path) ? t(`errors.${key}`) : undefined,
      )}
      <SaveErrorMessage error={error} />
      <button type="submit" disabled={isSaving || isBusy} className={primaryButton}>
        {t("save")}
      </button>
    </form>
  );
}

export function GroupError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-danger">
      {message}
    </p>
  );
}
