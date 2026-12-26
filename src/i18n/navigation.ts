import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Usar estos en lugar de los de `next/link` y `next/navigation`:
// agregan el idioma actual a la URL.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
