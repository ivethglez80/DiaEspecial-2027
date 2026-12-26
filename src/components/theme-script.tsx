"use client";

import { useLayoutEffect } from "react";
import { applyTheme, themeScript } from "./theme";

export function ThemeScript() {
  // Al cambiar de idioma React vuelve a crear <html> y el script no se
  // ejecuta de nuevo, así que hay que reaplicar el tema antes de pintar.
  useLayoutEffect(applyTheme, []);

  // El cambio de `type` evita el aviso de React sobre <script> en el navegador.
  // Ver "Preventing Flash" en la documentación de Next.
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}
