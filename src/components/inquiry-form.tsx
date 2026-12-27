"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { INQUIRY_MAX, inquiryInputSchema, type InquiryKind } from "@/contract/inquiries";
import { apiSend } from "@/lib/api-client";
import { createSolver } from "@/lib/challenge";
import { primaryButton } from "./styles";
import { TextField } from "./text-field";

const FIELDS = ["name", "email", "message"] as const;

/** Consulta o pedido de arrepentimiento, con filtro de bots. */
export function InquiryForm({ kind }: { kind: InquiryKind }) {
  const t = useTranslations("Inquiry");
  const locale = useLocale();
  const [solver] = useState(createSolver);
  const [invalid, setInvalid] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [failure, setFailure] = useState<"tooMany" | "unexpected">();
  const [code, setCode] = useState<string>();
  const isWithdrawal = kind === "withdrawal";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const input = inquiryInputSchema.safeParse({ ...data, kind, locale, challenge: "", solution: "" });
    const fields = input.success ? [] : input.error.issues.map(({ path }) => String(path[0]));
    setInvalid(fields);
    setFailure(undefined);
    if (!input.success) {
      const first = FIELDS.find((field) => fields.includes(field));
      if (first) form.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    setIsSending(true);
    try {
      const send = async () => apiSend("POST", "/inquiries", { ...input.data, ...(await solver.prepare()) });
      let result = await send();
      if (!result.ok && result.code === "challenge") {
        // Venció con la página abierta: se resuelve otro.
        solver.reset();
        result = await send();
      }
      if (result.ok) setCode((result.data as { code: string }).code);
      else setFailure(result.code === "too_many" ? "tooMany" : "unexpected");
    } catch {
      setFailure("unexpected");
    }
    setIsSending(false);
  }

  if (code) {
    return (
      <div role="status" className="mt-8 rounded-xl bg-liner p-5">
        <p className="text-lg font-semibold">{t(isWithdrawal ? "withdrawalSent" : "contactSent")}</p>
        <p className="mt-2">
          {t("code")} <strong className="font-mono select-all">{code}</strong>
        </p>
        <p className="mt-2">{t(isWithdrawal ? "withdrawalNext" : "contactNext")}</p>
      </div>
    );
  }
  const errorOf = (field: "name" | "email" | "message") => (invalid.includes(field) ? t(`errors.${field}`) : undefined);

  return (
    <form method="post" noValidate onSubmit={submit} onFocus={() => void solver.prepare().catch(() => {})} className="mt-8 space-y-5">
      <TextField name="name" label={t("name")} autoComplete="name" maxLength={INQUIRY_MAX.name} error={errorOf("name")} />
      <TextField
        name="email"
        type="email"
        label={t("email")}
        autoComplete="email"
        maxLength={INQUIRY_MAX.email}
        hint={isWithdrawal ? t("withdrawalEmailHint") : undefined}
        error={errorOf("email")}
      />
      <TextField
        multiline
        name="message"
        label={t(isWithdrawal ? "withdrawalMessage" : "message")}
        maxLength={INQUIRY_MAX.message}
        error={errorOf("message")}
      />
      {/* Trampa: nadie la ve ni llega con el teclado; un programa la completa. */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {failure && (
        <p role="alert" className="rounded-lg border border-danger px-3 py-2.5 text-sm text-danger">
          {t(`errors.${failure}`)}
        </p>
      )}
      <button type="submit" disabled={isSending} className={`${primaryButton} w-full`}>
        {isSending ? t("sending") : t(isWithdrawal ? "withdrawalSubmit" : "submit")}
      </button>
    </form>
  );
}
