import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

// Detecta el idioma del visitante y redirige: `/` -> `/es`.
const withLocale = createMiddleware(routing);

/** Al ingresar, el back necesita saber de qué IP viene: limita los intentos por persona. */
function withClientIp(request: NextRequest) {
  const headers = new Headers(request.headers);
  // Vercel la escribe él: el visitante no la puede inventar.
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  headers.delete("x-client-ip");
  if (ip) headers.set("x-client-ip", ip);
  headers.set("x-proxy-secret", process.env.PROXY_SECRET ?? "");
  return NextResponse.next({ request: { headers } });
}

export default function proxy(request: NextRequest) {
  return request.nextUrl.pathname.startsWith("/api/") ? withClientIp(request) : withLocale(request);
}

export const config = {
  // Todo excepto la API, los archivos internos y los que tienen extensión.
  // De la API, solo lo de las cuentas.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)", "/api/auth/:path*"],
};
