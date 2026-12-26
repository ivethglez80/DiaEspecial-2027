"use client";

import { useTranslations } from "next-intl";
import { MAX_DRAFTS } from "@/contract/draft";
import { useRouter } from "@/i18n/navigation";
import { DesignForm, type DesignOptions } from "./design-form";

export function CreateInvitation({ options }: { options: DesignOptions }) {
  const t = useTranslations("Editor");
  const router = useRouter();
  return (
    <DesignForm
      options={options}
      submitLabel={t("create")}
      conflict={t("tooMany", { max: MAX_DRAFTS })}
      onSaved={(id) => router.push(`/panel/${id}`)}
    />
  );
}
