"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import type { CouplePhoto } from "@/contract/event";
import { quietButton } from "../styles";
import { SaveErrorMessage, useSave } from "../ui";

/** Las fotos de los invitados, para ocultar o volver a mostrar. */
export function PhotoPanel({ photos, path }: { photos: CouplePhoto[]; path: string }) {
  const t = useTranslations("Photos");
  const { save, isSaving, error } = useSave();
  return (
    <>
      <SaveErrorMessage error={error} />
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map(({ id, url, author, isHidden }) => (
          <li key={id}>
            <a href={url} target="_blank">
              <Image
                src={url}
                alt={t("by", { name: author })}
                width={400}
                height={400}
                unoptimized
                className={`aspect-square w-full rounded-lg object-cover ${isHidden ? "opacity-35" : ""}`}
              />
            </a>
            <p className="mt-2 font-medium wrap-anywhere">{author}</p>
            {isHidden && <p className="text-sm text-muted">{t("hidden")}</p>}
            <button
              type="button"
              disabled={isSaving}
              aria-label={t(isHidden ? "showOf" : "hideOf", { name: author })}
              onClick={() => save("PUT", `${path}/photos/${id}`, { isHidden: !isHidden })}
              className={`mt-2 ${quietButton}`}
            >
              {t(isHidden ? "show" : "hide")}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
