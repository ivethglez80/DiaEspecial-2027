"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import {
  draftFeature,
  FORM_FEATURES,
  missingSteps,
  type Draft,
  type DraftStep,
  type FormFeature,
} from "@/contract/draft";
import { PREVIEW_MESSAGE } from "@/invitations/preview-bridge";
import { DesignForm, type DesignOptions } from "./design-form";
import { EventForm } from "./event-form";
import { featureForms } from "./feature-forms";
import { PublishPanel } from "./publish-panel";
import { SectionsForm } from "./sections-form";

type Step = "design" | "event" | "sections" | FormFeature | "done";

export function InvitationEditor({
  draft,
  options,
  timezones,
}: {
  draft: Draft;
  options: DesignOptions;
  timezones: string[];
}) {
  const t = useTranslations("Editor");
  const tFeature = useTranslations("Demo.feature");
  const frame = useRef<HTMLIFrameElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const features = FORM_FEATURES.filter((key) => {
    const { included, enabled } = draftFeature(draft, key);
    return included && enabled;
  });
  const steps: Step[] = ["design", "event", "sections", ...features, "done"];
  const missing = missingSteps(draft);
  const [chosen, setChosen] = useState<Step>(() => (missing[0] as Step | undefined) ?? "done");
  // El paso abierto puede desaparecer al cambiar de plan.
  const step = steps.includes(chosen) ? chosen : "sections";

  const titleOf = (key: Step) =>
    key === "design" || key === "event" || key === "sections" || key === "done"
      ? t(`steps.${key}`)
      : tFeature(key);

  const previewPath = `/${draft.locale}/panel/${draft.id}/vista`;
  // El marco carga una sola vez; después se actualiza por mensaje.
  const [initialPath] = useState(previewPath);
  const refreshPreview = (path: string) =>
    frame.current?.contentWindow?.postMessage({ type: PREVIEW_MESSAGE, path }, location.origin);

  // Al cambiar el idioma, la vista pasa a otra dirección.
  useEffect(() => refreshPreview(previewPath), [previewPath]);

  const open = (next: Step) => {
    setChosen(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  };
  const next = () => open(steps[steps.indexOf(step) + 1] ?? "done");
  const afterSave = () => {
    refreshPreview(previewPath);
    next();
  };

  return (
    <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <div>
        <nav aria-label={t("stepsLabel")}>
          <ol className="flex flex-wrap gap-2">
            {steps.map((key) => (
              <li key={key}>
                <button
                  type="button"
                  aria-current={key === step ? "step" : undefined}
                  onClick={() => open(key)}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border px-3 hover:bg-surface aria-[current]:border-accent aria-[current]:bg-surface aria-[current]:font-medium"
                >
                  {titleOf(key)}
                  {missing.includes(key as DraftStep) && (
                    <span className="size-2 rounded-full bg-danger">
                      <span className="sr-only">{t("missing")}</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <h2 ref={heading} tabIndex={-1} className="mt-8 scroll-mt-4 text-xl font-semibold outline-none!">
          {titleOf(step)}
        </h2>
        {step === "sections" && <p className="mt-1 text-sm text-muted">{t("sectionsIntro")}</p>}

        {/* Todos quedan montados: cambiar de paso no pierde lo escrito. */}
        <div className="mt-6">
          <div hidden={step !== "design"}>
            <DesignForm options={options} draft={draft} submitLabel={t("save")} onSaved={afterSave} />
          </div>
          <div hidden={step !== "event"}>
            <EventForm draft={draft} timezones={timezones} onSaved={afterSave} />
          </div>
          <div hidden={step !== "sections"}>
            <SectionsForm draft={draft} onChanged={() => refreshPreview(previewPath)} onNext={next} />
          </div>
          {features.map((key) => {
            const Form = featureForms[key];
            return (
              <div key={key} hidden={step !== key}>
                <Form draft={draft} onSaved={afterSave} />
              </div>
            );
          })}
          {step === "done" && (
            <>
              {missing.length === 0 ? (
                <p>{t("complete")}</p>
              ) : (
                <>
                  <p>{t("incomplete")}</p>
                  <ul className="mt-3 space-y-1">
                    {missing.map((key) => (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => open(key as Step)}
                          className="min-h-11 cursor-pointer underline underline-offset-4"
                        >
                          {titleOf(key as Step)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <PublishPanel draft={draft} isComplete={missing.length === 0} />
            </>
          )}
        </div>
      </div>

      <div>
        <div className="md:sticky md:top-6">
          <iframe
            ref={frame}
            src={initialPath}
            title={t("preview")}
            allow="autoplay; clipboard-write"
            className="h-[min(720px,80dvh)] w-full rounded-2xl border border-border bg-white max-md:hidden"
          />
          {missing.includes("event") && (
            <p className="mt-3 text-sm text-muted">{t("previewHint")}</p>
          )}
          <a
            href={previewPath}
            target="_blank"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {t("openPreview")}
          </a>
        </div>
      </div>
    </div>
  );
}
