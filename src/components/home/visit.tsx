"use client";

import { useEffect, type ReactNode } from "react";

/** Suma uno en el back. Si falla, no se pierde nada importante. */
const count = (body: { sponsorId?: string }) =>
  fetch("/api/public/visits", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    // Que llegue aunque se vaya de la página.
    keepalive: true,
  }).catch(() => undefined);

const KEY = "visit";

/** Cuenta la visita una vez por pestaña. No guarda nada de la persona. */
export function VisitCounter() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch {
      return;
    }
    void count({});
  }, []);
  return null;
}

export function SponsorLink({ id, href, children }: { id: string; href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener sponsored" onClick={() => void count({ sponsorId: id })}>
      {children}
    </a>
  );
}
