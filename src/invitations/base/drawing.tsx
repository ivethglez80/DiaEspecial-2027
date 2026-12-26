import type { CSSProperties } from "react";

/** Dibujo decorativo que toma el color del texto (`text-…`). */
export function Drawing({ src, className }: { src: string; className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`inv-drawing pointer-events-none ${className}`}
      style={{ "--drawing": `url("${src}")` } as CSSProperties}
    />
  );
}
