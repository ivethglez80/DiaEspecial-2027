"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { settingsInputSchema, type Settings } from "@/contract/catalog";
import { TextField } from "../text-field";
import { quietButton } from "../styles";
import { SaveErrorMessage, useSave } from "../ui";

export function DiscountForm({
  transferDiscountPercent,
}: Pick<Settings, "transferDiscountPercent">) {
  const t = useTranslations("Admin");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [isInvalid, setIsInvalid] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  return (
    <form
      noValidate
      className="max-w-sm space-y-3"
      onChange={() => setIsSaved(false)}
      onSubmit={async (event) => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get("discount"));
        const input = settingsInputSchema.safeParse({
          transferDiscountPercent: value === "" ? NaN : Number(value),
        });
        setIsInvalid(!input.success);
        if (input.success) setIsSaved((await save("PUT", "/admin/settings", input.data)) !== null);
      }}
    >
      <TextField
        name="discount"
        type="number"
        inputMode="numeric"
        min={0}
        max={90}
        defaultValue={transferDiscountPercent}
        label={t("plans.discount")}
        hint={t("plans.discountHint")}
        error={isInvalid ? t("plans.errors.discount") : undefined}
        action={<span className="absolute inset-y-0 right-4 grid place-items-center text-muted">%</span>}
      />
      <SaveErrorMessage error={error} />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={isSaving} className={quietButton}>
          {t("plans.discountSave")}
        </button>
        <span role="status" className="text-sm text-muted">
          {isSaved && tCommon("saved")}
        </span>
      </div>
    </form>
  );
}
