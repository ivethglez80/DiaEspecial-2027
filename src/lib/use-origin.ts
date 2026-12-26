"use client";

import { useSyncExternalStore } from "react";

/** "https://sitio.com". Vacío hasta que carga en el navegador. */
export const useOrigin = () =>
  useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
