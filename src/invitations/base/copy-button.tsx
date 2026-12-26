"use client";

import { useEffect, useState } from "react";

export function CopyButton({
  value,
  label,
  copiedLabel,
}: {
  value: string;
  label: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard
          .writeText(value)
          .then(() => setCopied(true))
          // Sin permiso para copiar, el dato queda a la vista para hacerlo a mano.
          .catch(() => {})
      }
      className="min-h-11 cursor-pointer px-2 text-base underline underline-offset-4"
    >
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
