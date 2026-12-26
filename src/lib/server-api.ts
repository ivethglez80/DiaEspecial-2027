import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { apiUrl } from "./api-url";
import { homeFor, RETURN_PARAM, type Role } from "./roles";

export type User = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  /** Hasta que lo confirme no puede pagar. */
  mustConfirmEmail: boolean;
  role: Role;
};

/** Llama al back desde el servidor con la sesión del visitante. */
async function request(path: string) {
  return fetch(`${apiUrl}/api${path}`, {
    headers: { cookie: (await cookies()).toString() },
    cache: "no-store",
  });
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await request(path);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`El back respondió ${res.status} en ${path}`);
  return res.json();
}

export const getUser = cache(async (): Promise<User | null> => {
  const res = await request("/me");
  if (res.status === 401) return null;
  // Un back caído no es lo mismo que no tener sesión.
  if (!res.ok) throw new Error(`El back respondió ${res.status} en /me`);
  return res.json();
});

/**
 * Exige sesión y, si se indica, un rol. Se llama en cada página protegida y
 * no en un layout, porque los layouts no se vuelven a ejecutar al navegar.
 * El back vuelve a comprobar los permisos en cada pedido.
 */
export async function requireUser(
  locale: Locale,
  role?: Role,
  /** A dónde volver después de ingresar: ver `safeReturnPath`. */
  returnTo?: string,
): Promise<User> {
  const user = await getUser();
  if (!user) return redirect({
      href: returnTo
        ? { pathname: "/ingresar", query: { [RETURN_PARAM]: returnTo } }
        : "/ingresar",
      locale,
    });
  if (role && user.role !== role)
    return redirect({ href: homeFor(user.role), locale });
  return user;
}
