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

export function emailError(email: string): FieldError | undefined {
  if (!email) return "emailRequired";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "emailInvalid";
}

/** El largo solo importa al elegir una nueva. */
export function passwordError(password: string, isNew: boolean): FieldError | undefined {
  if (!password) return "passwordRequired";
  if (isNew && password.length < PASSWORD_MIN) return "passwordShort";
  if (isNew && password.length > PASSWORD_MAX) return "passwordLong";
}

export function validate(
  mode: "signIn" | "signUp",
  values: Record<Field, string>,
): FieldErrors {
  return {
    name: mode === "signUp" && !values.name ? "nameRequired" : undefined,
    email: emailError(values.email),
    password: passwordError(values.password, mode === "signUp"),
  };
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
