"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export const PREVIEW_MESSAGE = "invitation:preview";

/**
 * Dentro de la vista previa: cambia de opciones sin recargar, así no se pierde
 * el lugar de la página ni se vuelve a cerrar el sobre.
 */
export function PreviewBridge() {
  const router = useRouter();

  useEffect(() => {
    const onMessage = ({ origin, data }: MessageEvent) => {
      if (origin !== location.origin || data?.type !== PREVIEW_MESSAGE) return;
      if (typeof data.path === "string" && /^\/(?!\/)/.test(data.path)) {
        // La misma dirección: cambiaron los datos guardados.
        if (data.path === location.pathname + location.search) router.refresh();
        else router.replace(data.path, { scroll: false });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [router]);

  return null;
}
