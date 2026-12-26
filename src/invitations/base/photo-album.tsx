"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { AlbumPhoto } from "@/contract/event";
import { apiSend } from "@/lib/api-client";
import { shrinkImage } from "@/lib/image";
import type { AlbumAccess } from "../types";
import { useGuest } from "./guest-provider";

type Failure = "full" | "invalid" | "closed" | "unexpected";

/** Fotos de los invitados. Con `slug` vacío es una muestra: no sube nada. */
export function PhotoAlbum({ album }: { album: AlbumAccess }) {
  const t = useTranslations("Invitation.photos");
  const { slug, status, maxPhotos, needsGroupLink } = album;
  const { token, identify } = useGuest();
  const [photos, setPhotos] = useState<AlbumPhoto[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const canSee = status === "open" && (!needsGroupLink || album.token !== undefined);

  useEffect(() => {
    if (!slug || !canSee) return;
    let isCurrent = true;
    const load = async () => {
      const base = `/public/invitations/${slug}`;
      const result = await apiSend("GET", token ? `${base}/replies/${token}/photos` : `${base}/photos`);
      if (isCurrent && result.ok) setPhotos(result.data as AlbumPhoto[]);
    };
    void load();
    return () => {
      isCurrent = false;
    };
  }, [slug, canSee, token]);

  if (status === "before") return <p className="mt-4">{t("before")}</p>;
  if (!canSee) return <p className="mt-4">{t("groupOnly")}</p>;

  const mine = photos.filter(({ isMine }) => isMine).length;
  const left = Math.max(0, maxPhotos - mine);
  const path = `/public/invitations/${slug}/replies/${token}/photos`;

  async function upload(files: File[]) {
    if (!files.length || !token) return;
    setFailure(files.length > left ? "full" : null);
    const chosen = files.slice(0, left);
    for (const [index, file] of chosen.entries()) {
      setProgress({ done: index + 1, total: chosen.length });
      const image = await shrinkImage(file).catch(() => null);
      if (!image) {
        setFailure("invalid");
        continue;
      }
      const result = await apiSend("POST", path, image.blob);
      if (!result.ok) {
        setFailure(result.error === "conflict" ? "closed" : "unexpected");
        break;
      }
      const photo = result.data as AlbumPhoto;
      setPhotos((current) => [photo, ...current]);
    }
    setProgress(null);
  }

  async function remove(id: string) {
    const result = await apiSend("DELETE", `${path}/${id}`);
    if (result.ok) setPhotos((current) => current.filter((photo) => photo.id !== id));
    else setFailure("unexpected");
  }

  return (
    <div className="mt-4 space-y-5">
      <p>{t("intro", { count: maxPhotos })}</p>
      {!slug && <p>{t("sample")}</p>}

      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label={t("add")}
        onChange={(event) => {
          void upload([...(event.target.files ?? [])]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        disabled={!slug || progress !== null || left === 0}
        onClick={() => (token ? picker.current?.click() : void identify())}
        className="inv-button disabled:cursor-default disabled:opacity-60"
      >
        {progress ? t("uploading", progress) : t("add")}
      </button>
      {token && <p>{t("left", { count: left })}</p>}
      {failure && (
        <p role="alert" className="inv-error">
          {t(`errors.${failure}`, { count: maxPhotos })}
        </p>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 text-left">
          {photos.map((photo) => (
            <li key={photo.id}>
              <a href={photo.url} target="_blank">
                <Image
                  src={photo.url}
                  alt={t("by", { name: photo.author })}
                  width={400}
                  height={400}
                  unoptimized
                  className="aspect-square w-full object-cover"
                />
              </a>
              <p className="mt-1 text-base wrap-anywhere">{photo.author}</p>
              {photo.isMine && (
                <button
                  type="button"
                  onClick={() => remove(photo.id)}
                  className="min-h-11 cursor-pointer text-base underline underline-offset-4"
                >
                  {t("remove")}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
