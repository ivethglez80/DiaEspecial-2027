"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { settingsInputSchema, type Settings } from "@/contract/catalog";
import { primaryButton } from "../styles";
import { TextField } from "../text-field";
import { SaveErrorMessage, useSave } from "../ui";

export function SettingsForm({ transfer, whatsapp, business }: Settings) {
  const t = useTranslations("Admin.settings");
  const tCheckout = useTranslations("Checkout");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [invalid, setInvalid] = useState<string[]>([]);
  const [isSaved, setIsSaved] = useState(false);

  const missing = (field: string) => (invalid.includes(`business.${field}`) ? t("errors.business") : undefined);

  return (
    <form
      noValidate
      className="max-w-md space-y-10"
      onChange={() => setIsSaved(false)}
      onSubmit={async (event) => {
        event.preventDefault();
        if (isSaving) return;
        const data = new FormData(event.currentTarget);
        const text = (name: string) => String(data.get(name)).trim() || undefined;
        const account = {
          holder: text("holder"),
          bank: text("bank"),
          alias: text("alias"),
          account: text("account"),
        };
        const owner = {
          name: text("businessName"),
          taxId: text("taxId"),
          address: text("address"),
          email: text("businessEmail"),
        };
        const input = settingsInputSchema.safeParse({
          // Todo vacío: no se ofrece transferencia.
          transfer: Object.values(account).some(Boolean) ? account : null,
          business: Object.values(owner).some(Boolean) ? owner : null,
          whatsapp: text("whatsapp")?.replace(/[\s+()-]/g, "") ?? null,
        });
        setInvalid(input.success ? [] : input.error.issues.map(({ path }) => path.join(".")));
        if (input.success) setIsSaved((await save("PUT", "/admin/settings", input.data)) !== null);
      }}
    >
      <fieldset className="space-y-5">
        <legend className="mb-1 text-xl font-semibold">{t("transfer")}</legend>
        <p className="text-muted">{t("transferHint")}</p>
        <TextField name="holder" label={tCheckout("holder")} maxLength={100} defaultValue={transfer?.holder} error={invalid.includes("transfer.holder") ? t("errors.holder") : undefined} />
        <TextField name="bank" label={tCheckout("bank")} maxLength={80} defaultValue={transfer?.bank} />
        <TextField name="alias" label={tCheckout("alias")} maxLength={40} defaultValue={transfer?.alias} error={invalid.includes("transfer.alias") ? t("errors.alias") : undefined} />
        <TextField name="account" label={tCheckout("account")} maxLength={40} defaultValue={transfer?.account} />
      </fieldset>
      <fieldset className="space-y-5">
        <legend className="mb-1 text-xl font-semibold">{t("contact")}</legend>
        <TextField
          name="whatsapp"
          type="tel"
          label="WhatsApp"
          hint={t("whatsappHint")}
          defaultValue={whatsapp ?? undefined}
          error={invalid.includes("whatsapp") ? t("errors.whatsapp") : undefined}
        />
      </fieldset>
      <fieldset className="space-y-5">
        <legend className="mb-1 text-xl font-semibold">{t("business")}</legend>
        <p className="text-muted">{t("businessHint")}</p>
        <TextField name="businessName" label={t("businessName")} maxLength={120} defaultValue={business?.name} error={missing("name")} />
        <TextField name="taxId" label="CUIT" maxLength={20} defaultValue={business?.taxId} error={missing("taxId")} />
        <TextField name="address" label={t("address")} maxLength={200} defaultValue={business?.address} error={missing("address")} />
        <TextField name="businessEmail" type="email" label={t("businessEmail")} maxLength={200} defaultValue={business?.email} error={missing("email")} />
      </fieldset>
      <div className="space-y-3">
        <SaveErrorMessage error={error} />
        <div className="flex items-center gap-3">
          <button type="submit" disabled={isSaving} className={primaryButton}>
            {t("save")}
          </button>
          <span role="status" className="text-sm text-muted">{isSaved && tCommon("saved")}</span>
        </div>
      </div>
    </form>
  );
}
