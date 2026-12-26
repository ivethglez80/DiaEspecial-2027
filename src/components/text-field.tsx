import type { ComponentProps, ReactNode } from "react";

type Props = Omit<ComponentProps<"input">, "id" | "name"> & {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  /** Control a la derecha del campo, por ejemplo "Mostrar". */
  action?: ReactNode;
  /** Varias líneas. */
  multiline?: boolean;
};

export function TextField({ name, label, error, hint, action, multiline, ...input }: Props) {
  const messageId = `${name}-message`;
  const message = error ?? hint;
  const Control = (multiline ? "textarea" : "input") as "input";

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-1.5">
        <Control
          {...input}
          id={name}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={`${multiline ? "block min-h-24 py-2" : "h-11"} w-full rounded-lg border border-border bg-background px-3 text-base aria-invalid:border-danger ${action ? "pr-24" : ""}`}
        />
        {action}
      </div>
      {message && (
        <p
          id={messageId}
          className={`mt-1.5 text-sm ${error ? "text-danger" : "text-muted"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
