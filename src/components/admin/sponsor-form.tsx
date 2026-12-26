"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { sponsorInputSchema, type Sponsor } from "@/contract/catalog";
import { Link, useRouter } from "@/i18n/navigation";
import { apiSend } from "@/lib/api-client";
import { shrinkImage } from "@/lib/image";
import { TextField } from "../text-field";
import { SponsorLogo } from "./sponsor-logo";
import { primaryButton, quietButton } from "../styles";
import { Checkbox, SaveErrorMessage, useSave } from "../ui";

const LIST = "/admin/sponsors";

export function SponsorForm({ sponsor }: { sponsor?: Sponsor }) {
  const t = useTranslations("Admin");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const { save, isSaving, error } = useSave();
  const [invalid, setInvalid] = useState<string[]>([]);
  const [logo, setLogo] = useState(sponsor?.logoUrl ?? "");
  const [upload, setUpload] = useState<"idle" | "uploading" | "failed">("idle");

  async function uploadLogo(file?: File) {
    if (!file) return;
    setUpload("uploading");
    const image = await shrinkImage(file, { maxSide: 600, isTransparent: true }).catch(() => null);
    const result = image && (await apiSend("POST", "/admin/sponsors/logo", image.blob));
    setUpload(result?.ok ? "idle" : "failed");
    if (!result?.ok) return;
    setLogo((result.data as { url: string }).url);
    setInvalid((paths) => paths.filter((path) => path !== "logoUrl"));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || upload === "uploading") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const input = sponsorInputSchema.safeParse({
      name: text("name"),
      logoUrl: logo,
      linkUrl: text("linkUrl") || null,
      startsOn: text("startsOn") || null,
      endsOn: text("endsOn") || null,
      isActive: data.has("isActive"),
    });
    if (!input.success) {
      const paths = input.error.issues.map(({ path }) => path.join("."));
      setInvalid(paths);
      form.querySelector<HTMLInputElement>(`[name="${paths[0]}"]`)?.focus();
      return;
    }
    setInvalid([]);
    const saved = sponsor
      ? await save("PUT", `/admin/sponsors/${sponsor.id}`, input.data)
      : await save("POST", "/admin/sponsors", input.data);
    if (saved) router.push(LIST);
  }

  const errorOf = (field: "name" | "logoUrl" | "linkUrl" | "endsOn") =>
    invalid.includes(field) ? t(`sponsors.errors.${field}`) : undefined;

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-8 max-w-xl space-y-5">
      <TextField name="name" label={t("sponsors.name")} maxLength={80} defaultValue={sponsor?.name} error={errorOf("name")} />
      <div>
        <p className="font-medium">{t("sponsors.logo")}</p>
        <p id="logo-hint" className="text-sm text-muted">
          {t("sponsors.logoHint")}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {logo && <SponsorLogo url={logo} />}
          <label
            className={`${quietButton} has-disabled:cursor-default has-disabled:opacity-40 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
          >
            {t(upload === "uploading" ? "sponsors.logoUploading" : logo ? "sponsors.logoChange" : "sponsors.logoAdd")}
            <input
              type="file"
              name="logoUrl"
              accept="image/png,image/jpeg,image/webp"
              aria-describedby="logo-hint"
              aria-invalid={invalid.includes("logoUrl") || undefined}
              disabled={upload === "uploading"}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void uploadLogo(file);
              }}
              className="sr-only"
            />
          </label>
        </div>
        <div role="alert" className="text-sm text-danger">
          {upload === "failed" ? t("sponsors.logoFailed") : errorOf("logoUrl")}
        </div>
      </div>
      <TextField name="linkUrl" type="url" label={t("sponsors.link")} defaultValue={sponsor?.linkUrl ?? ""} error={errorOf("linkUrl")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="startsOn" type="date" label={t("sponsors.startsOn")} defaultValue={sponsor?.startsOn ?? ""} />
        <TextField name="endsOn" type="date" label={t("sponsors.endsOn")} defaultValue={sponsor?.endsOn ?? ""} error={errorOf("endsOn")} />
      </div>
      <Checkbox name="isActive" defaultChecked={sponsor?.isActive ?? true} label={t("sponsors.isActive")} hint={t("sponsors.isActiveHint")} />
      <SaveErrorMessage error={error} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving || upload === "uploading"} className={primaryButton}>
          {t("sponsors.save")}
        </button>
        <Link href={LIST} className={quietButton}>
          {tCommon("cancel")}
        </Link>
      </div>
    </form>
  );
}
