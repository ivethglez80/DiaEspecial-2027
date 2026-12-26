export type Role = "client" | "superadmin";

/** Página a la que va cada rol al ingresar. */
export const homeFor = (role: string | null | undefined) =>
  role === "superadmin" ? "/admin" : "/panel";
