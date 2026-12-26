"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type ComponentType } from "react";
import {
  draftFeature,
  INCLUDED_MUSIC,
  type Draft,
  type FormFeature,
} from "@/contract/draft";
import { featureContent, MAX_SEATS, type FeatureContent } from "@/contract/invitation";
import { apiSend } from "@/lib/api-client";
import { shrinkImage } from "@/lib/image";
import { quietButton } from "../styles";
import { TextField } from "../text-field";
import { MoveButtons, moveItem } from "../ui";
import { GroupError, StepForm } from "./step-form";

type FeatureFormProps = { draft: Draft; onSaved: () => void };

/** Lo que comparten: ruta, esquema y forma de guardar. */
const featureStep = (draft: Draft, key: FormFeature) => ({
  prefix: key,
  path: `/invitations/${draft.id}/features/${key}`,
  schema: featureContent[key],
  wrap: (content: unknown) => ({ enabled: true, content }),
});

const savedContent = <K extends FormFeature>(draft: Draft, key: K) =>
  draftFeature(draft, key).content as Partial<FeatureContent<K>> | undefined;

function MusicForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.music");
  const tErrors = useTranslations("Editor.errors");
  const saved = savedContent(draft, "music");
  const [url, setUrl] = useState(saved?.url ?? "");
  const [title, setTitle] = useState(saved?.title ?? "");
  const [isOwn, setIsOwn] = useState(Boolean(saved?.url && saved.url !== INCLUDED_MUSIC));
  const [status, setStatus] = useState<"idle" | "uploading" | "failed">("idle");

  async function upload(file?: File) {
    if (!file) return;
    setStatus("uploading");
    const result = await apiSend("POST", `/invitations/${draft.id}/media`, file);
    setStatus(result.ok ? "idle" : "failed");
    if (!result.ok) return;
    setUrl((result.data as { url: string }).url);
    if (!title || title === t("includedTitle")) setTitle(file.name.replace(/\.\w+$/, "").slice(0, 80));
  }

  const radio = "flex min-h-11 cursor-pointer items-center gap-3";
  return (
    <StepForm
      {...featureStep(draft, "music")}
      onSaved={onSaved}
      isBusy={status === "uploading"}
      read={() => ({ url, title: isOwn ? title : t("includedTitle") })}
    >
      {(errorOf) => (
        <>
          <div>
            <label className={radio}>
              <input
                type="radio"
                name="music.source"
                checked={!isOwn && url === INCLUDED_MUSIC}
                onChange={() => {
                  setIsOwn(false);
                  setUrl(INCLUDED_MUSIC);
                }}
                className="size-4 accent-accent"
              />
              {t("included")}
            </label>
            <label className={radio}>
              <input
                type="radio"
                name="music.source"
                checked={isOwn}
                onChange={() => {
                  setIsOwn(true);
                  setUrl(saved?.url !== INCLUDED_MUSIC ? (saved?.url ?? "") : "");
                }}
                className="size-4 accent-accent"
              />
              {t("own")}
            </label>
          </div>
          {isOwn && (
            <div className="space-y-5">
              <div>
                <label htmlFor="music.file" className="block text-sm font-medium">
                  {t("file")}
                </label>
                <input
                  id="music.file"
                  type="file"
                  accept=".mp3,.m4a,audio/mpeg,audio/mp4"
                  disabled={status === "uploading"}
                  onChange={(event) => upload(event.target.files?.[0])}
                  className="mt-1.5 block w-full text-sm file:mr-3 file:h-11 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-border file:bg-surface file:px-4 file:font-medium"
                />
                <p role="status" className="mt-1.5 text-sm text-muted">
                  {status === "uploading" ? t("uploading") : url ? t("uploaded") : t("rights")}
                </p>
                <GroupError message={status === "failed" ? tErrors("file") : undefined} />
              </div>
              <TextField
                name="music.title"
                label={t("title")}
                maxLength={80}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                error={errorOf("title")}
              />
            </div>
          )}
          {url && (
            <audio key={url} controls preload="none" src={url} aria-label={title || t("title")} className="w-full" />
          )}
          <GroupError message={url ? undefined : errorOf("url", "music")} />
        </>
      )}
    </StepForm>
  );
}

function CalendarForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.calendar");
  return (
    <StepForm
      {...featureStep(draft, "calendar")}
      onSaved={onSaved}
      read={(text) => ({ durationHours: Number(text("durationHours") ?? NaN) })}
    >
      {(errorOf) => (
        <TextField
          name="calendar.durationHours"
          type="number"
          inputMode="decimal"
          min={1}
          max={48}
          step="any"
          label={t("duration")}
          hint={t("hint")}
          defaultValue={savedContent(draft, "calendar")?.durationHours}
          error={errorOf("durationHours", "duration")}
        />
      )}
    </StepForm>
  );
}

function ScheduleForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.schedule");
  const nextId = useRef(1);
  const [items, setItems] = useState(() =>
    (savedContent(draft, "schedule")?.items ?? [{ time: "", title: "" }]).map((item, index) => ({
      ...item,
      id: -index,
    })),
  );
  const change = (index: number, next: { time?: string; title?: string }) =>
    setItems(items.map((item, other) => (other === index ? { ...item, ...next } : item)));

  return (
    <StepForm
      {...featureStep(draft, "schedule")}
      onSaved={onSaved}
      read={() => ({ items: items.map(({ time, title }) => ({ time, title })) })}
    >
      {(errorOf) => (
        <>
          <ol className="space-y-4">
            {items.map((item, index) => {
              const name = item.title || t("moment", { number: index + 1 });
              return (
                <li key={item.id} className="rounded-lg border border-border p-4">
                  <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
                    <TextField
                      name={`schedule.items.${index}.time`}
                      type="time"
                      label={t("time")}
                      value={item.time}
                      onChange={(event) => change(index, { time: event.target.value })}
                      error={errorOf(`items.${index}.time`)}
                    />
                    <TextField
                      name={`schedule.items.${index}.title`}
                      label={t("item")}
                      maxLength={80}
                      value={item.title}
                      onChange={(event) => change(index, { title: event.target.value })}
                      error={errorOf(`items.${index}.title`)}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <MoveButtons
                      name={name}
                      index={index}
                      count={items.length}
                      disabled={false}
                      onMove={(to) => setItems(moveItem(items, index, to))}
                    />
                    <RemoveButton
                      label={t("remove", { name })}
                      onClick={() => setItems(items.filter((other) => other !== item))}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
          <GroupError message={errorOf("items", "items")} />
          {items.length < 12 && (
            <button
              type="button"
              onClick={() => setItems([...items, { time: "", title: "", id: nextId.current++ }])}
              className={quietButton}
            >
              {t("add")}
            </button>
          )}
        </>
      )}
    </StepForm>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-lg px-3 text-sm text-danger wrap-anywhere hover:bg-surface"
    >
      {label}
    </button>
  );
}

function DressCodeForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.dressCode");
  const saved = savedContent(draft, "dressCode");
  const [colors, setColors] = useState(saved?.colors ?? []);
  return (
    <StepForm
      {...featureStep(draft, "dressCode")}
      onSaved={onSaved}
      read={(text) => ({ style: text("style"), note: text("note"), colors })}
    >
      {(errorOf) => (
        <>
          <TextField
            name="dressCode.style"
            label={t("style")}
            hint={t("styleHint")}
            maxLength={60}
            defaultValue={saved?.style}
            error={errorOf("style")}
          />
          <TextField multiline name="dressCode.note" label={t("note")} maxLength={200} defaultValue={saved?.note} />
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t("colors")}</legend>
            <ul className="mb-3 flex flex-wrap gap-3 empty:hidden">
              {colors.map((color, index) => (
                <li key={index} className="flex items-center rounded-lg border border-border">
                  <input
                    type="color"
                    aria-label={t("color", { number: index + 1 })}
                    value={color}
                    onChange={(event) =>
                      setColors(colors.map((other, at) => (at === index ? event.target.value : other)))
                    }
                    className="ml-1 h-9 w-12 cursor-pointer"
                  />
                  <button
                    type="button"
                    aria-label={t("removeColor", { number: index + 1 })}
                    onClick={() => setColors(colors.filter((_, at) => at !== index))}
                    className="grid size-11 cursor-pointer place-items-center text-lg text-muted hover:text-foreground"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            {colors.length < 12 && (
              <button type="button" onClick={() => setColors([...colors, "#8e4585"])} className={quietButton}>
                {t("addColor")}
              </button>
            )}
          </fieldset>
        </>
      )}
    </StepForm>
  );
}

function GalleryForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.gallery");
  const max = draft.plan.features.gallery?.photos ?? 0;
  const [photos, setPhotos] = useState(savedContent(draft, "gallery")?.photos ?? []);
  const [isUploading, setIsUploading] = useState(false);
  const [failed, setFailed] = useState(0);

  async function upload(files: File[]) {
    setIsUploading(true);
    setFailed(0);
    // De a una, para no saturar la conexión del celular.
    for (const file of files) {
      try {
        const { blob, width, height } = await shrinkImage(file);
        const result = await apiSend("POST", `/invitations/${draft.id}/media`, blob);
        if (!result.ok) throw new Error(result.error);
        const { url } = result.data as { url: string };
        setPhotos((current) => [...current, { url, alt: "", width, height }]);
      } catch {
        setFailed((count) => count + 1);
      }
    }
    setIsUploading(false);
  }

  return (
    <StepForm
      {...featureStep(draft, "gallery")}
      onSaved={onSaved}
      isBusy={isUploading}
      read={() => ({ photos })}
    >
      {(errorOf) => (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <label
              className={`${quietButton} has-disabled:cursor-default has-disabled:opacity-40 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
            >
              {isUploading ? t("uploading") : t("add")}
              <input
                type="file"
                name="gallery.photos"
                accept="image/*"
                multiple
                disabled={isUploading || photos.length >= max}
                onChange={(event) => {
                  const files = [...(event.target.files ?? [])].slice(0, max - photos.length);
                  event.target.value = "";
                  void upload(files);
                }}
                className="sr-only"
              />
            </label>
            <p role="status" className="text-sm text-muted">
              {t("count", { count: photos.length, max })}
            </p>
          </div>
          <GroupError message={failed > 0 ? t("failed", { count: failed }) : undefined} />
          <GroupError message={photos.length > max ? t("tooMany", { max }) : photos.length === 0 ? errorOf("photos", "photos") : undefined} />
          <ul className="space-y-3">
            {photos.map((photo, index) => (
              <li key={photo.url} className="flex gap-4 rounded-lg border border-border p-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- ya viene achicada */}
                <img src={photo.url} alt={photo.alt} className="h-28 w-21 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <TextField
                    name={`gallery.photos.${index}.alt`}
                    label={t("alt", { number: index + 1 })}
                    maxLength={140}
                    value={photo.alt}
                    onChange={(event) =>
                      setPhotos(photos.map((other) => (other === photo ? { ...photo, alt: event.target.value } : other)))
                    }
                  />
                  <div className="mt-1 flex flex-wrap items-center justify-between">
                    <MoveButtons
                      name={t("photo", { number: index + 1 })}
                      index={index}
                      count={photos.length}
                      disabled={isUploading}
                      onMove={(to) => setPhotos(moveItem(photos, index, to))}
                    />
                    <RemoveButton
                      label={t("remove", { number: index + 1 })}
                      onClick={() => setPhotos(photos.filter((other) => other !== photo))}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </StepForm>
  );
}

function BankForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Invitation.bank");
  const tEditor = useTranslations("Editor");
  const saved = savedContent(draft, "bank");
  return (
    <StepForm
      {...featureStep(draft, "bank")}
      onSaved={onSaved}
      read={(text) => ({
        message: text("message"),
        holder: text("holder"),
        bank: text("bank"),
        alias: text("alias"),
        account: text("account"),
      })}
    >
      {(errorOf) => (
        <>
          <TextField
            multiline
            name="bank.message"
            label={tEditor("bankMessage")}
            maxLength={300}
            defaultValue={saved?.message}
          />
          <TextField name="bank.holder" label={t("holder")} maxLength={100} defaultValue={saved?.holder} error={errorOf("holder")} />
          <TextField name="bank.bank" label={t("bank")} maxLength={80} defaultValue={saved?.bank} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField name="bank.alias" label={t("alias")} maxLength={40} defaultValue={saved?.alias} error={errorOf("alias", "alias")} />
            <TextField name="bank.account" label={t("account")} maxLength={40} defaultValue={saved?.account} />
          </div>
        </>
      )}
    </StepForm>
  );
}

function RsvpForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.rsvp");
  const saved = savedContent(draft, "rsvp");
  const isGeneral = draft.guestMode === "general";
  return (
    <StepForm
      {...featureStep(draft, "rsvp")}
      onSaved={onSaved}
      read={(text) => ({
        deadline: text("deadline"),
        // En la personalizada, los lugares son de cada grupo.
        maxSeats: isGeneral ? Number(text("maxSeats") ?? NaN) : (saved?.maxSeats ?? 4),
        note: text("note"),
      })}
    >
      {(errorOf) => (
        <>
          <TextField
            name="rsvp.deadline"
            type="date"
            max={draft.eventLocal?.slice(0, 10)}
            label={t("deadline")}
            hint={t("deadlineHint")}
            defaultValue={saved?.deadline}
          />
          {isGeneral && (
            <TextField
              name="rsvp.maxSeats"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_SEATS}
              label={t("maxSeats")}
              hint={t("maxSeatsHint")}
              defaultValue={saved?.maxSeats}
              error={errorOf("maxSeats", "seats")}
            />
          )}
          <TextField multiline name="rsvp.note" label={t("note")} maxLength={300} defaultValue={saved?.note} />
          <p className="text-sm text-muted">{t("links")}</p>
        </>
      )}
    </StepForm>
  );
}

export const featureForms: Record<FormFeature, ComponentType<FeatureFormProps>> = {
  music: MusicForm,
  calendar: CalendarForm,
  schedule: ScheduleForm,
  dressCode: DressCodeForm,
  gallery: GalleryForm,
  bank: BankForm,
  rsvp: RsvpForm,
};
