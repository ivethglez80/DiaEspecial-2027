import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Detecta el idioma del visitante y redirige: `/` -> `/es`.
export default createMiddleware(routing);

export const config = {
  // Todo excepto la API, los archivos internos y los que tienen extensión.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
