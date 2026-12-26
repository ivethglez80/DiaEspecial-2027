"use client";

import { useTranslations } from "next-intl";
import { useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { useRouter } from "@/i18n/navigation";
import { apiSend, type ApiError } from "@/lib/api-client";
import { quietButton } from "./styles";

/** Guarda en el back y lleva la cuenta de cómo va. Devuelve `null` si falló. */
export function useSave() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function save(...request: Parameters<typeof apiSend>) {
    setIsSaving(true);
    setError(null);
    const result = await apiSend(...request);
    setIsSaving(false);
    if (!result.ok) {
      setError(result.error);
      return null;
    }
    router.refresh();
    return result;
  }

  return { save, isSaving, error };
}

export function SaveErrorMessage({
  error,
  conflict,
}: {
  error: ApiError | null;
  /** Qué decir cuando el back no lo permite por cómo están las cosas. */
  conflict?: string;
}) {
  const t = useTranslations("Common.saveError");
  if (!error) return null;
  return (
    <p role="alert" className="rounded-lg border border-danger px-3 py-2.5 text-sm text-danger">
      {error === "conflict" && conflict ? conflict : t(error)}
    </p>
  );
}

export function Checkbox({
  label,
  hint,
  ...input
}: Omit<ComponentProps<"input">, "type"> & { label: ReactNode; hint?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5 has-disabled:cursor-default">
      <input type="checkbox" {...input} className="size-4 shrink-0 accent-accent" />
      <span>
        {label}
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export function Group({
  legend,
  hint,
  error,
  children,
}: {
  legend: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="border-t border-border pt-6">
      <legend className="sr-only">{legend}</legend>
      <p aria-hidden="true" className="text-lg font-semibold">
        {legend}
      </p>
      {hint && <p className="mt-1 max-w-prose text-sm text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

/** Flechas para ordenar: funcionan con teclado y en el celular. */
export function MoveButtons({
  name,
  index,
  count,
  disabled,
  onMove,
}: {
  name: string;
  index: number;
  count: number;
  disabled: boolean;
  onMove: (to: number) => void;
}) {
  const t = useTranslations("Common");
  const button = "grid size-11 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface hover:text-foreground disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";
  const arrow = (up: boolean) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
      <path d={up ? "m6 14 6-6 6 6" : "m6 10 6 6 6-6"} />
    </svg>
  );
  return (
    <div className="flex">
      <button type="button" aria-label={t("moveUp", { name })} disabled={disabled || index === 0} onClick={() => onMove(index - 1)} className={button}>
        {arrow(true)}
      </button>
      <button type="button" aria-label={t("moveDown", { name })} disabled={disabled || index === count - 1} onClick={() => onMove(index + 1)} className={button}>
        {arrow(false)}
      </button>
    </div>
  );
}

export function moveItem<T>(list: T[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function Badge({ children, quiet }: { children: ReactNode; quiet?: boolean }) {
  return (
    <span
      className={`rounded-md px-2 py-0.5 text-sm ${quiet ? "bg-surface text-muted" : "bg-accent text-accent-foreground"}`}
    >
      {children}
    </span>
  );
}

export function DeleteButton({
  name,
  text,
  path,
  after,
  conflict,
  label,
  title,
}: {
  name: string;
  /** Qué se pierde. */
  text: string;
  path: string;
  /** A dónde ir después. Sin esto, se queda en la página. */
  after?: string;
  conflict?: string;
  /** Qué dice el botón, si no es "Eliminar". */
  label?: string;
  title?: string;
}) {
  const titleId = useId();
  const t = useTranslations("Common");
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const { save, isSaving, error } = useSave();

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={`${quietButton} text-danger`}>
        {label ?? t("delete")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-border bg-background p-6 text-foreground backdrop:bg-black/50"
      >
        <h2 id={titleId} className="text-lg font-semibold wrap-anywhere">
          {title ?? t("deleteTitle", { name })}
        </h2>
        <p className="mt-2 mb-6 text-muted">{text}</p>
        <SaveErrorMessage error={error} conflict={conflict} />
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className={quietButton}>
            {t("cancel")}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={async () => {
              if (!(await save("DELETE", path))) return;
              dialog.current?.close();
              if (after) router.push(after);
            }}
            className="inline-flex h-11 cursor-pointer items-center rounded-lg bg-danger px-5 font-medium text-background disabled:opacity-60"
          >
            {label ?? t("delete")}
          </button>
        </div>
      </dialog>
    </>
  );
}
