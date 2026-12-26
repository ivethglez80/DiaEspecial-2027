"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { MediaFeature } from "@/contract/draft";
import { apiSend } from "@/lib/api-client";
import { shrinkImage } from "@/lib/image";
import { quietButton } from "./styles";

/** Una foto opcional: la achica, la sube y devuelve su dirección. */
export function PhotoField({
  invitationId,
  feature,
  name,
  url,
  onChange,
  onUploading,
}: {
  invitationId: string;
  feature: MediaFeature;
  /** De quién o de qué es, para los lectores de pantalla. */
  name: string;
  url?: string;
  onChange: (url: string | undefined) => void;
  /** Mientras sube no hay que guardar: la foto quedaría afuera. */
  onUploading: (isUploading: boolean) => void;
}) {
  const t = useTranslations("Common.photo");
  const [status, setStatus] = useState<"idle" | "uploading" | "failed">("idle");

  async function upload(file?: File) {
    if (!file) return;
    setStatus("uploading");
    onUploading(true);
    const image = await shrinkImage(file).catch(() => null);
    const result = image && (await apiSend("POST", `/invitations/${invitationId}/media?for=${feature}`, image.blob));
    setStatus(result?.ok ? "idle" : "failed");
    onUploading(false);
    if (result?.ok) onChange((result.data as { url: string }).url);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- ya viene achicada */}
        {url && <img src={url} alt="" className="size-16 rounded-md object-cover" />}
        <label
          className={`${quietButton} has-disabled:cursor-default has-disabled:opacity-40 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
        >
          {status === "uploading" ? t("uploading") : t(url ? "change" : "add")}
          <input
            type="file"
            accept="image/*"
            aria-label={t("of", { name })}
            disabled={status === "uploading"}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              void upload(file);
            }}
            className="sr-only"
          />
        </label>
        {url && (
          <button
            type="button"
            aria-label={t("removeOf", { name })}
            onClick={() => onChange(undefined)}
            className="min-h-11 cursor-pointer rounded-lg px-3 text-sm text-danger hover:bg-surface"
          >
            {t("remove")}
          </button>
        )}
      </div>
      {status === "failed" && (
        <p role="alert" className="mt-1.5 text-sm text-danger">
          {t("failed")}
        </p>
      )}
    </div>
  );
}
