"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { giftInputSchema, MAX_GIFTS, type Gift } from "@/contract/extras";
import { PhotoField } from "../photo-field";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { DeleteButton, MoveButtons, moveItem, SaveErrorMessage, useSave } from "../ui";

/** La lista de regalos, con quién reservó cada uno. */
export function GiftPanel({ gifts, invitationId, canAdd }: { gifts: Gift[]; invitationId: string; canAdd: boolean }) {
  const t = useTranslations("Gifts");
  const path = `/invitations/${invitationId}/gifts`;
  const { save, isSaving, error } = useSave();
  /** El que se edita, o "new". */
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="mt-8 max-w-3xl space-y-8">
      {gifts.length > 0 && (
        <ol className="divide-y divide-border border-y border-border">
          {gifts.map((gift, index) => (
            <li key={gift.id} className="py-5">
              {open === gift.id ? (
                <GiftForm path={path} invitationId={invitationId} gift={gift} onClose={() => setOpen(null)} />
              ) : (
                <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
                  {gift.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- ya viene achicada
                    <img src={gift.imageUrl} alt="" className="size-20 rounded-md object-cover" />
                  )}
                  <div className="min-w-0 flex-1 basis-56">
                    <h2 className="font-semibold wrap-anywhere">{gift.name}</h2>
                    {gift.description && <p className="wrap-anywhere">{gift.description}</p>}
                    <p className={gift.reservedBy ? "font-medium wrap-anywhere" : "text-muted"}>
                      {gift.reservedBy ? t("reservedBy", { name: gift.reservedBy }) : t("free")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <MoveButtons
                      name={gift.name}
                      index={index}
                      count={gifts.length}
                      disabled={isSaving || !canAdd}
                      onMove={(to) => save("PUT", `${path}/order`, { ids: moveItem(gifts, index, to).map(({ id }) => id) })}
                    />
                    {gift.reservedBy && (
                      <button
                        type="button"
                        disabled={isSaving}
                        aria-label={t("releaseOf", { name: gift.name })}
                        onClick={() => save("DELETE", `${path}/${gift.id}/reservation`)}
                        className={quietButton}
                      >
                        {t("release")}
                      </button>
                    )}
                    {canAdd && (
                      <button type="button" onClick={() => setOpen(gift.id)} className={quietButton}>
                        {t("edit")}
                      </button>
                    )}
                    <DeleteButton
                      name={gift.name}
                      text={t(gift.reservedBy ? "deleteReserved" : "deleteText")}
                      path={`${path}/${gift.id}`}
                      after={`/panel/${invitationId}/regalos`}
                    />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      {gifts.length === 0 && open !== "new" && <p className="text-muted">{t("empty")}</p>}
      <SaveErrorMessage error={error} />
      {canAdd &&
        gifts.length < MAX_GIFTS &&
        (open === "new" ? (
          <GiftForm path={path} invitationId={invitationId} onClose={() => setOpen(null)} />
        ) : (
          <button type="button" onClick={() => setOpen("new")} className={primaryButton}>
            {t("add")}
          </button>
        ))}
    </div>
  );
}

function GiftForm({
  path,
  invitationId,
  gift,
  onClose,
}: {
  path: string;
  invitationId: string;
  gift?: Gift;
  onClose: () => void;
}) {
  const t = useTranslations("Gifts");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [imageUrl, setImageUrl] = useState(gift?.imageUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [invalid, setInvalid] = useState<PropertyKey[]>([]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || isUploading) return;
    const data = new FormData(event.currentTarget);
    const read = (name: string) => String(data.get(name) ?? "").trim() || undefined;
    const input = giftInputSchema.safeParse({
      name: read("name"),
      description: read("description"),
      link: read("link"),
      imageUrl,
    });
    setInvalid(input.success ? [] : input.error.issues.map(({ path: [key] }) => key));
    if (!input.success) return;
    const saved = gift
      ? await save("PUT", `${path}/${gift.id}`, input.data)
      : await save("POST", path, input.data);
    if (saved) onClose();
  }

  return (
    <form noValidate onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border p-5">
      <TextField name="name" label={t("name")} maxLength={100} defaultValue={gift?.name} error={invalid.includes("name") ? t("errors.name") : undefined} />
      <TextField multiline name="description" label={t("description")} maxLength={300} defaultValue={gift?.description} />
      <TextField name="link" type="url" label={t("link")} hint={t("linkHint")} maxLength={500} defaultValue={gift?.link} error={invalid.includes("link") ? t("errors.link") : undefined} />
      <PhotoField invitationId={invitationId} feature="gifts" name={gift?.name ?? t("new")} url={imageUrl} onChange={setImageUrl} onUploading={setIsUploading} />
      <SaveErrorMessage error={error} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving || isUploading} className={primaryButton}>
          {t("save")}
        </button>
        <button type="button" onClick={onClose} className={quietButton}>
          {tCommon("cancel")}
        </button>
      </div>
    </form>
  );
}
