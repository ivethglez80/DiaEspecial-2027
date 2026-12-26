"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { confirmPath, homeFor } from "@/lib/roles";
import { TextField } from "../text-field";
import {
  PASSWORD_MAX,
  PASSWORD_MIN,
  toFormError,
  validate,
  type Field,
  type FieldErrors,
  type FormError,
} from "./validation";

export function AuthForm({
  mode,
  returnTo,
}: {
  mode: "signIn" | "signUp";
  returnTo?: string;
}) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<FormError | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Vale tanto al terminar el formulario como al llegar con sesión iniciada.
  useEffect(() => {
    if (!session) return;
    const home = homeFor(session.user.role);
    router.replace(returnTo && home === "/panel" ? returnTo : home);
  }, [session, router, returnTo]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      password: String(data.get("password") ?? ""),
    };

    const found = validate(mode, values);
    setErrors(found);
    setFormError(null);
    const firstInvalid = (["name", "email", "password"] as const).find(
      (field) => found[field],
    );
    if (firstInvalid) {
      form.querySelector<HTMLInputElement>(`#${firstInvalid}`)?.focus();
      return;
    }

    setIsSending(true);
    try {
      const { email, password, name } = values;
      const { error } =
        mode === "signUp"
          ? await authClient.signUp.email({ name, email, password, callbackURL: confirmPath(locale) })
          : await authClient.signIn.email({ email, password });
      if (!error) return; // Sigue en "enviando" hasta que cambia de página.
      setFormError(toFormError(error));
    } catch {
      setFormError("unexpected");
    }
    setIsSending(false);
  }

  const errorText = (field: Field) => {
    const error = errors[field];
    return error && t(`errors.${error}`, { min: PASSWORD_MIN, max: PASSWORD_MAX });
  };

  return (
    // method="post": si se envía antes de que cargue el JavaScript, la
    // contraseña no termina en la dirección de la página.
    <form method="post" noValidate onSubmit={handleSubmit} className="mt-8 space-y-5">
      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-danger px-3 py-2.5 text-sm text-danger"
        >
          {t(`errors.${formError}`)}
        </p>
      )}

      {mode === "signUp" && (
        <TextField
          name="name"
          label={t("name")}
          autoComplete="name"
          maxLength={100}
          error={errorText("name")}
        />
      )}
      <TextField
        name="email"
        type="email"
        label={t("email")}
        autoComplete="email"
        error={errorText("email")}
      />
      <TextField
        name="password"
        type={showPassword ? "text" : "password"}
        label={t("password")}
        autoComplete={mode === "signUp" ? "new-password" : "current-password"}
        hint={
          mode === "signUp" ? t("passwordHint", { min: PASSWORD_MIN }) : undefined
        }
        error={errorText("password")}
        action={
          <button
            type="button"
            aria-controls="password"
            onClick={() => setShowPassword((shown) => !shown)}
            className="absolute inset-y-0 right-0 cursor-pointer rounded-lg px-3 text-sm text-muted hover:text-foreground"
          >
            {showPassword ? t("hidePassword") : t("showPassword")}
          </button>
        }
      />

      <button
        type="submit"
        disabled={isSending}
        className="h-11 w-full cursor-pointer rounded-lg bg-accent px-5 font-medium text-accent-foreground disabled:cursor-wait disabled:opacity-60"
      >
        {isSending ? t("sending") : t(`${mode}.submit`)}
      </button>
    </form>
  );
}
