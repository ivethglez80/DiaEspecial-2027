// Los mismos límites que aplica el back (src/auth.ts).
export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

export type Field = "name" | "email" | "password";
export type FieldError =
  | "nameRequired"
  | "emailRequired"
  | "emailInvalid"
  | "passwordRequired"
  | "passwordShort"
  | "passwordLong";
export type FieldErrors = Partial<Record<Field, FieldError>>;

export function validate(
  mode: "signIn" | "signUp",
  values: Record<Field, string>,
): FieldErrors {
  const errors: FieldErrors = {};

  if (mode === "signUp" && !values.name) errors.name = "nameRequired";

  if (!values.email) errors.email = "emailRequired";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "emailInvalid";

  if (!values.password) errors.password = "passwordRequired";
  else if (mode === "signUp" && values.password.length < PASSWORD_MIN)
    errors.password = "passwordShort";
  else if (mode === "signUp" && values.password.length > PASSWORD_MAX)
    errors.password = "passwordLong";

  return errors;
}

export type FormError =
  | "invalidCredentials"
  | "emailTaken"
  | "tooManyAttempts"
  | "unexpected";

/** Traduce la respuesta del back a uno de nuestros mensajes. */
export function toFormError(error: { code?: string; status: number }): FormError {
  if (error.status === 429) return "tooManyAttempts";
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") return "invalidCredentials";
  if (error.code?.startsWith("USER_ALREADY_EXISTS")) return "emailTaken";
  return "unexpected";
}
