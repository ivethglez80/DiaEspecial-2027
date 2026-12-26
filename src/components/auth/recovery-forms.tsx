"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { primaryButton } from "../styles";
import { TextField } from "../text-field";
import { emailError, PASSWORD_MAX, PASSWORD_MIN, passwordError, toFormError, type FieldError, type FormError } from "./validation";

function useRequest() {
  const [error, setError] = useState<FieldError>();
  const [failure, setFailure] = useState<FormError | "expired">();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  async function send(request: () => Promise<{ error: { code?: string; status: number } | null }>) {
    setFailure(undefined);
    setStatus("sending");
    try {
      const { error } = await request();
      setStatus(error ? "idle" : "done");
      if (error) setFailure(error.code === "INVALID_TOKEN" ? "expired" : toFormError(error));
    } catch {
      setStatus("idle");
      setFailure("unexpected");
    }
  }
  return { error, setError, failure, status, send };
}

const link = "underline underline-offset-4 hover:text-accent";

export function ForgotForm() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const { error, setError, failure, status, send } = useRequest();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    const found = emailError(email);
    setError(found);
    if (!found) void send(() => authClient.requestPasswordReset({ email, redirectTo: `/${locale}/restablecer` }));
  }

  if (status === "done") return <p role="status" className="mt-8 rounded-xl bg-liner p-5">{t("forgot.sent")}</p>;
  return (
    <form method="post" noValidate onSubmit={submit} className="mt-8 space-y-5">
      {failure && failure !== "expired" && <p role="alert" className="text-sm text-danger">{t(`errors.${failure}`)}</p>}
      <TextField name="email" type="email" label={t("email")} autoComplete="email" error={error && t(`errors.${error}`, { min: PASSWORD_MIN, max: PASSWORD_MAX })} />
      <button type="submit" disabled={status === "sending"} className={`${primaryButton} w-full`}>
        {status === "sending" ? t("sending") : t("forgot.submit")}
      </button>
    </form>
  );
}

export function ResetForm({ token }: { token: string | null }) {
  const t = useTranslations("Auth");
  const [isShown, setIsShown] = useState(false);
  const { error, setError, failure, status, send } = useRequest();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || !token) return;
    const newPassword = String(new FormData(event.currentTarget).get("password"));
    const found = passwordError(newPassword, true);
    setError(found);
    if (!found) void send(() => authClient.resetPassword({ newPassword, token }));
  }

  if (status === "done") {
    return (
      <div className="mt-8 rounded-xl bg-liner p-5">
        <p role="status">{t("reset.done")}</p>
        <Link href="/ingresar" className={`${primaryButton} mt-5`}>
          {t("signIn.submit")}
        </Link>
      </div>
    );
  }
  if (!token || failure === "expired") {
    return (
      <p role="alert" className="mt-8">
        {t("reset.expired")}{" "}
        <Link href="/recuperar" className={link}>
          {t("reset.again")}
        </Link>
      </p>
    );
  }
  return (
    <form method="post" noValidate onSubmit={submit} className="mt-8 space-y-5">
      {failure && <p role="alert" className="text-sm text-danger">{t(`errors.${failure}`)}</p>}
      <TextField
        name="password"
        type={isShown ? "text" : "password"}
        label={t("password")}
        autoComplete="new-password"
        hint={t("passwordHint", { min: PASSWORD_MIN })}
        error={error && t(`errors.${error}`, { min: PASSWORD_MIN, max: PASSWORD_MAX })}
        action={
          <button
            type="button"
            aria-controls="password"
            onClick={() => setIsShown(!isShown)}
            className="absolute inset-y-0 right-0 cursor-pointer rounded-lg px-3 text-sm text-muted hover:text-foreground"
          >
            {t(isShown ? "hidePassword" : "showPassword")}
          </button>
        }
      />
      <button type="submit" disabled={status === "sending"} className={`${primaryButton} w-full`}>
        {status === "sending" ? t("sending") : t("reset.submit")}
      </button>
    </form>
  );
}
