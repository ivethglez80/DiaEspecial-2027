"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { apiSend } from "@/lib/api-client";
import { primaryButton } from "./styles";
import { SaveErrorMessage } from "./ui";

/** Con un botón: los programas de correo abren los links solos. */
export function OptOutForm({ token }: { token: string }) {
  const t = useTranslations("OptOut");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "failed">("idle");
  if (status === "done") return <p role="status" className="mt-8 rounded-xl bg-liner p-5">{t("done")}</p>;
  return (
    <div className="mt-8 space-y-4">
      <SaveErrorMessage error={status === "failed" ? "unexpected" : null} />
      <button
        type="button"
        disabled={status === "sending"}
        onClick={async () => {
          setStatus("sending");
          const { ok } = await apiSend("POST", `/public/guests/${encodeURIComponent(token)}/opt-out`);
          setStatus(ok ? "done" : "failed");
        }}
        className={primaryButton}
      >
        {t("submit")}
      </button>
    </div>
  );
}
