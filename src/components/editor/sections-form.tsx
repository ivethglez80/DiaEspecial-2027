"use client";

import { useTranslations } from "next-intl";
import { useOptimistic, useTransition } from "react";
import { draftFeature, type Draft } from "@/contract/draft";
import { FEATURE_KEYS } from "@/contract/invitation";
import { primaryButton } from "../styles";
import { Checkbox, SaveErrorMessage, useSave } from "../ui";

/** Prende y apaga lo que incluye el plan. Cada cambio se guarda solo. */
export function SectionsForm({
  draft,
  onChanged,
  onNext,
}: {
  draft: Draft;
  onChanged: () => void;
  onNext: () => void;
}) {
  const t = useTranslations("Editor");
  const tFeature = useTranslations("Demo.feature");
  const { save, error } = useSave();
  const [isPending, startTransition] = useTransition();
  const keys = FEATURE_KEYS.filter((key) => key in draft.plan.features);
  const [enabled, setEnabled] = useOptimistic(
    keys.filter((key) => draftFeature(draft, key).enabled),
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-x-6 sm:grid-cols-2">
        {keys.map((key) => (
          <Checkbox
            key={key}
            label={tFeature(key)}
            hint={key === "checkIn" ? t("checkInHint") : undefined}
            checked={enabled.includes(key)}
            disabled={isPending}
            onChange={(event) => {
              const isOn = event.target.checked;
              startTransition(async () => {
                setEnabled(isOn ? [...enabled, key] : enabled.filter((other) => other !== key));
                if (await save("PUT", `/invitations/${draft.id}/features/${key}`, { enabled: isOn })) onChanged();
              });
            }}
          />
        ))}
      </div>
      <SaveErrorMessage error={error} />
      <button type="button" onClick={onNext} className={primaryButton}>
        {t("next")}
      </button>
    </div>
  );
}
