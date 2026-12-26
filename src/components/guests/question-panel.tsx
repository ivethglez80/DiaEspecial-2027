"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import {
  MAX_OPTIONS,
  QUESTION_SCOPES,
  QUESTION_TYPES,
  questionInputSchema,
  type Question,
  type QuestionInput,
} from "@/contract/guests";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { Checkbox, DeleteButton, MoveButtons, moveItem, SaveErrorMessage, useSave } from "../ui";

export function QuestionPanel({
  questions,
  presets,
  max,
  invitationId,
}: {
  questions: Question[];
  presets: QuestionInput[];
  max: number;
  invitationId: string;
}) {
  const t = useTranslations("Questions");
  const path = `/invitations/${invitationId}/questions`;
  const { save, isSaving, error } = useSave();
  /** La que se edita, o "new". */
  const [open, setOpen] = useState<string | null>(null);
  const unused = presets.filter(({ text }) => !questions.some((question) => question.text === text));
  const isFull = questions.length >= max;

  return (
    <div className="mt-8 max-w-3xl space-y-8">
      <p className="text-muted">
        {questions.length > max ? t("over", { max }) : t("count", { count: questions.length, max })}
      </p>
      {questions.length > 0 && (
        <ol className="divide-y divide-border border-y border-border">
          {questions.map((question, index) => (
            <li key={question.id} className="py-4">
              {open === question.id ? (
                <QuestionForm path={path} question={question} onClose={() => setOpen(null)} />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="font-medium wrap-anywhere">{question.text}</p>
                    <p className="text-sm text-muted wrap-anywhere">
                      {[
                        question.type === "choice" ? question.options.map(({ text }) => text).join(", ") : t(`types.${question.type}`),
                        t(`scopes.${question.scope}`),
                        ...(question.isRequired ? [t("required")] : []),
                      ].join(". ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <MoveButtons
                      name={question.text}
                      index={index}
                      count={questions.length}
                      disabled={isSaving}
                      onMove={(to) =>
                        save("PUT", `${path}/order`, { ids: moveItem(questions, index, to).map(({ id }) => id) })
                      }
                    />
                    <button type="button" onClick={() => setOpen(question.id)} className={quietButton}>
                      {t("edit")}
                    </button>
                    <DeleteButton
                      name={question.text}
                      text={t("deleteText")}
                      path={`${path}/${question.id}`}
                      after={`/panel/${invitationId}/preguntas`}
                    />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      <SaveErrorMessage error={error} />

      {!isFull && (
        <>
          {open === "new" ? (
            <QuestionForm path={path} onClose={() => setOpen(null)} />
          ) : (
            <button type="button" onClick={() => setOpen("new")} className={primaryButton}>
              {t("add")}
            </button>
          )}
          {unused.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">{t("ready")}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {unused.map((preset) => (
                  <li key={preset.text}>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => save("POST", path, preset)}
                      className="min-h-11 cursor-pointer rounded-lg border border-border px-4 py-2 text-left hover:bg-surface disabled:opacity-60"
                    >
                      <span aria-hidden="true">+ </span>
                      {preset.text}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

const newOption = () => ({ id: crypto.randomUUID(), text: "" });

function QuestionForm({ path, question, onClose }: { path: string; question?: Question; onClose: () => void }) {
  const t = useTranslations("Questions");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [type, setType] = useState<Question["type"]>(question?.type ?? "yesNo");
  const [options, setOptions] = useState(() =>
    question?.options.length ? question.options : [newOption(), newOption()],
  );
  const [invalid, setInvalid] = useState<string[]>([]);
  const form = useRef<HTMLFormElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const data = new FormData(event.currentTarget);
    const input = questionInputSchema.safeParse({
      text: String(data.get("text")),
      type,
      scope: data.get("scope"),
      isRequired: data.has("isRequired"),
      allowMultiple: data.has("allowMultiple"),
      options: type === "choice" ? options : [],
    });
    setInvalid(input.success ? [] : input.error.issues.map(({ path }) => path.join(".")));
    if (!input.success) return;
    const saved = question
      ? await save("PUT", `${path}/${question.id}`, input.data)
      : await save("POST", path, input.data);
    if (saved) onClose();
  }

  const select = "mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-base";
  return (
    <form ref={form} noValidate onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border p-5">
      <TextField name="text" label={t("text")} maxLength={200} defaultValue={question?.text} error={invalid.includes("text") ? t("errors.text") : undefined} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          {t("type")}
          <select value={type} onChange={(event) => setType(event.target.value as Question["type"])} className={select}>
            {QUESTION_TYPES.map((key) => (
              <option key={key} value={key}>
                {t(`types.${key}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          {t("scope")}
          <select name="scope" defaultValue={question?.scope ?? "person"} className={select}>
            {QUESTION_SCOPES.map((key) => (
              <option key={key} value={key}>
                {t(`scopes.${key}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {type === "choice" && (
        <fieldset className="space-y-4">
          <legend className="sr-only">{t("types.choice")}</legend>
          {options.map((option, index) => (
            <div key={option.id} className="flex items-start gap-2">
              <div className="flex-1">
                <TextField
                  name={`options.${index}.text`}
                  label={t("option", { number: index + 1 })}
                  maxLength={80}
                  value={option.text}
                  onChange={(event) =>
                    setOptions(options.map((other) => (other === option ? { ...option, text: event.target.value } : other)))
                  }
                  error={invalid.includes(`options.${index}.text`) ? t("errors.option") : undefined}
                />
              </div>
              <button
                type="button"
                aria-label={t("removeOption", { number: index + 1 })}
                onClick={() => setOptions(options.filter((other) => other !== option))}
                className="mt-6.5 grid size-11 cursor-pointer place-items-center rounded-lg text-xl text-muted hover:bg-surface hover:text-foreground"
              >
                ×
              </button>
            </div>
          ))}
          {invalid.includes("options") && (
            <p role="alert" className="text-sm text-danger">
              {t("errors.options")}
            </p>
          )}
          {options.length < MAX_OPTIONS && (
            <button type="button" onClick={() => setOptions([...options, newOption()])} className={quietButton}>
              {t("addOption")}
            </button>
          )}
          <Checkbox name="allowMultiple" defaultChecked={question?.allowMultiple} label={t("multiple")} />
        </fieldset>
      )}
      <Checkbox name="isRequired" defaultChecked={question?.isRequired ?? true} label={t("required")} />
      <SaveErrorMessage error={error} conflict={question && t("answered")} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {t("save")}
        </button>
        <button type="button" onClick={onClose} className={quietButton}>
          {tCommon("cancel")}
        </button>
      </div>
    </form>
  );
}
