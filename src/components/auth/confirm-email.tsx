"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { confirmPath } from "@/lib/roles";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { emailError, PASSWORD_MAX, PASSWORD_MIN, toFormError, type FieldError, type FormError } from "./validation";

/** Pide confirmar el email: mandar otro link, o corregirlo si está mal escrito. */
export function ConfirmEmail({ email, className = "" }: { email: string; className?: string }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<FieldError>();
  const [failure, setFailure] = useState<FormError>();
  const callbackURL = confirmPath(locale);

  // El link se abre en otra pestaña o en el teléfono: al volver, se actualiza.
  useEffect(() => {
    const refresh = () => document.visibilityState === "visible" && router.refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [router]);

  async function send(request: () => Promise<FormError | undefined>) {
    if (isSending) return;
    setIsSending(true);
    setIsSent(false);
    setFailure(undefined);
    const problem = await request().catch((): FormError => "unexpected");
    setFailure(problem);
    setIsSent(!problem);
    setIsSending(false);
    if (!problem) setIsEditing(false);
    router.refresh();
  }

  const resend = () =>
    send(async () => {
      const { error } = await authClient.sendVerificationEmail({ email, callbackURL });
      // Lo confirmó en otro lado: al actualizar, este aviso desaparece.
      if (error && error.code !== "EMAIL_ALREADY_VERIFIED") return toFormError(error);
    });

  function change(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newEmail = String(new FormData(event.currentTarget).get("newEmail")).trim().toLowerCase();
    const found = emailError(newEmail);
    setError(found);
    if (found) return;
    if (newEmail === email) return void resend();
    void send(async () => {
      const { error } = await authClient.changeEmail({ newEmail, callbackURL });
      if (error) return toFormError(error);
      // Si ya es de otra cuenta, el back no avisa: el email sigue igual.
      const { data } = await authClient.getSession();
      if (data?.user.email !== newEmail) return "emailTaken";
    });
  }

  return (
    <section aria-labelledby="confirm-email" className={`rounded-xl bg-liner p-5 ${className}`}>
      <h2 id="confirm-email" className="text-lg font-semibold">
        {t("confirm.title")}
      </h2>
      <p className="mt-1 max-w-prose wrap-anywhere">{t("confirm.intro", { email })}</p>
      <div role="status">{isSent && <p className="mt-3 font-medium">{t("confirm.sent")}</p>}</div>
      {failure && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {t(failure === "emailTaken" ? "confirm.taken" : `errors.${failure}`)}
        </p>
      )}
      {isEditing ? (
        <form method="post" noValidate onSubmit={change} className="mt-4 max-w-md space-y-4">
          <TextField
            name="newEmail"
            type="email"
            label={t("email")}
            autoComplete="email"
            autoFocus
            defaultValue={email}
            error={error && t(`errors.${error}`, { min: PASSWORD_MIN, max: PASSWORD_MAX })}
          />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={isSending} className={primaryButton}>
              {isSending ? t("sending") : t("confirm.save")}
            </button>
            <button type="button" onClick={() => setIsEditing(false)} className={`${quietButton} bg-background`}>
              {t("confirm.cancel")}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" disabled={isSending} onClick={resend} className={`${quietButton} bg-background`}>
            {isSending ? t("sending") : t("confirm.resend")}
          </button>
          <button
            type="button"
            onClick={() => {
              setError(undefined);
              setIsEditing(true);
            }}
            className="min-h-11 cursor-pointer underline underline-offset-4"
          >
            {t("confirm.change")}
          </button>
        </div>
      )}
    </section>
  );
}
