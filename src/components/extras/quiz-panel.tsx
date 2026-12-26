"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { MAX_QUIZ_OPTIONS, MAX_QUIZ_QUESTIONS, quizInputSchema, type QuizQuestion } from "@/contract/extras";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { DeleteButton, MoveButtons, moveItem, SaveErrorMessage, useSave } from "../ui";

export function QuizPanel({
  questions,
  invitationId,
  canAdd,
}: {
  questions: QuizQuestion[];
  invitationId: string;
  canAdd: boolean;
}) {
  const t = useTranslations("Quiz");
  const path = `/invitations/${invitationId}/quiz`;
  const { save, isSaving, error } = useSave();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="mt-8 max-w-3xl space-y-8">
      {questions.length > 0 && (
        <ol className="divide-y divide-border border-y border-border">
          {questions.map((question, index) => (
            <li key={question.id} className="py-4">
              {open === question.id ? (
                <QuizForm path={path} question={question} onClose={() => setOpen(null)} />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <h2 className="font-medium wrap-anywhere">{question.text}</h2>
                    <p className="text-sm text-muted wrap-anywhere">
                      {t("answerIs", { answer: question.options.find(({ id }) => id === question.correctId)?.text ?? "" })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <MoveButtons
                      name={question.text}
                      index={index}
                      count={questions.length}
                      disabled={isSaving || !canAdd}
                      onMove={(to) => save("PUT", `${path}/order`, { ids: moveItem(questions, index, to).map(({ id }) => id) })}
                    />
                    {canAdd && (
                      <button type="button" onClick={() => setOpen(question.id)} className={quietButton}>
                        {t("edit")}
                      </button>
                    )}
                    <DeleteButton
                      name={question.text}
                      text={t("deleteText")}
                      path={`${path}/${question.id}`}
                      after={`/panel/${invitationId}/quiz`}
                    />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      {questions.length === 0 && open !== "new" && <p className="text-muted">{t("empty")}</p>}
      <SaveErrorMessage error={error} />
      {canAdd &&
        questions.length < MAX_QUIZ_QUESTIONS &&
        (open === "new" ? (
          <QuizForm path={path} onClose={() => setOpen(null)} />
        ) : (
          <button type="button" onClick={() => setOpen("new")} className={primaryButton}>
            {t("add")}
          </button>
        ))}
    </div>
  );
}

const newOption = () => ({ id: crypto.randomUUID() as string, text: "" });

function QuizForm({ path, question, onClose }: { path: string; question?: QuizQuestion; onClose: () => void }) {
  const t = useTranslations("Quiz");
  const tCommon = useTranslations("Common");
  const { save, isSaving, error } = useSave();
  const [options, setOptions] = useState(() => question?.options ?? [newOption(), newOption(), newOption()]);
  const [correctId, setCorrectId] = useState(question?.correctId ?? "");
  const [invalid, setInvalid] = useState<string[]>([]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) return;
    const input = quizInputSchema.safeParse({
      text: String(new FormData(event.currentTarget).get("text")),
      options,
      correctId,
    });
    setInvalid(input.success ? [] : input.error.issues.map((issue) => issue.path.join(".")));
    if (!input.success) return;
    const saved = question
      ? await save("PUT", `${path}/${question.id}`, input.data)
      : await save("POST", path, input.data);
    if (saved) onClose();
  }

  return (
    <form noValidate onSubmit={submit} className="max-w-2xl space-y-5 rounded-xl border border-border p-5">
      <TextField name="text" label={t("text")} maxLength={200} defaultValue={question?.text} error={invalid.includes("text") ? t("errors.text") : undefined} />
      <fieldset className="space-y-4">
        <legend className="mb-3 text-sm text-muted">{t("optionsHint")}</legend>
        {options.map((option, index) => (
          <div key={option.id} className="flex items-start gap-2">
            <input
              type="radio"
              name="correct"
              aria-label={t("isRight", { number: index + 1 })}
              checked={correctId === option.id}
              onChange={() => setCorrectId(option.id)}
              className="mt-10 mr-1 size-5 shrink-0 accent-accent"
            />
            <div className="flex-1">
              <TextField
                name={`options.${index}.text`}
                label={t("option", { number: index + 1 })}
                maxLength={100}
                value={option.text}
                onChange={(event) =>
                  setOptions(options.map((other) => (other === option ? { ...option, text: event.target.value } : other)))
                }
                error={invalid.includes(`options.${index}.text`) ? t("errors.option") : undefined}
              />
            </div>
            {options.length > 2 && (
              <button
                type="button"
                aria-label={t("removeOption", { number: index + 1 })}
                onClick={() => setOptions(options.filter((other) => other !== option))}
                className="mt-6.5 grid size-11 cursor-pointer place-items-center rounded-lg text-xl text-muted hover:bg-surface hover:text-foreground"
              >
                ×
              </button>
            )}
          </div>
        ))}
        {invalid.includes("correctId") && (
          <p role="alert" className="text-sm text-danger">
            {t("errors.correct")}
          </p>
        )}
        {options.length < MAX_QUIZ_OPTIONS && (
          <button type="button" onClick={() => setOptions([...options, newOption()])} className={quietButton}>
            {t("addOption")}
          </button>
        )}
      </fieldset>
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
