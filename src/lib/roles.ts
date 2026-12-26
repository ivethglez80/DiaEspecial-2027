export type Role = "client" | "superadmin";

/** Página a la que va cada rol al ingresar. */
export const homeFor = (role: string | null | undefined) =>
  role === "superadmin" ? "/admin" : "/panel";

/** A dónde lleva el link del email que confirma la cuenta. */
export const confirmPath = (locale: string) => `/${locale}/confirmar`;

export const RETURN_PARAM = "volver";

/** Solo páginas conocidas: un link ajeno no puede elegir a dónde se va. */
export const safeReturnPath = (value: unknown) =>
  typeof value === "string" && /^\/panel\/nueva\?plan=[0-9a-f-]{36}$/.test(value)
    ? value
    : undefined;
