"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** La música lo escucha: el navegador solo la deja sonar tras un toque. */
export const OPEN_EVENT = "invitation:open";

/**
 * Comportamiento del sobre. El dibujo lo pone cada modelo en `cover`, y lo
 * anima según `[data-state="opening"]`.
 */
export function EnvelopeShell({
  cover,
  label,
  duration = 1200,
  children,
}: {
  cover: ReactNode;
  label: string;
  duration?: number;
  children: ReactNode;
}) {
  const [state, setState] = useState<"closed" | "opening" | "open">("closed");
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state !== "opening") return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setState("open"), still ? 0 : duration);
    content.current?.focus({ preventScroll: true });
    return () => clearTimeout(timer);
  }, [state, duration]);

  return (
    <>
      {state !== "open" && (
        <div className="inv-envelope" data-state={state}>
          {cover}
          <button
            type="button"
            aria-label={label}
            disabled={state !== "closed"}
            onClick={() => {
              window.dispatchEvent(new Event(OPEN_EVENT));
              setState("opening");
            }}
            className="absolute inset-0 z-10 size-full cursor-pointer -outline-offset-8!"
          />
        </div>
      )}
      <div
        ref={content}
        tabIndex={-1}
        inert={state === "closed"}
        className="outline-none!"
      >
        {children}
      </div>
    </>
  );
}
