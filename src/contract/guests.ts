// Invitados, preguntas y confirmaciones.
// Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import type { Plan } from "./catalog.ts";
import type { Album } from "./event.ts";
import type { Extras } from "./extras.ts";
import { MAX_SEATS, type Invitation } from "./invitation.ts";

/** Tope de grupos por invitación, para frenar abusos del link general. */
export const MAX_GROUPS = 1000;
/** Cuántos grupos se pueden cargar de una vez. */
export const MAX_NEW_GROUPS = 200;
export const MAX_OPTIONS = 12;

const line = (max: number) => z.string().trim().min(1).max(max);
export const NAME_MAX = 80;

export const QUESTION_TYPES = ["yesNo", "text", "choice"] as const;
/** Por cada persona que asiste, o una vez por grupo. */
export const QUESTION_SCOPES = ["person", "group"] as const;

export const questionInputSchema = z
  .object({
    text: line(200),
    type: z.enum(QUESTION_TYPES),
    scope: z.enum(QUESTION_SCOPES),
    isRequired: z.boolean(),
    /** Solo para `choice`. */
    allowMultiple: z.boolean(),
    options: z.array(z.object({ id: z.uuid(), text: line(80) })).max(MAX_OPTIONS),
  })
  .refine(({ type, options }) => type !== "choice" || options.length >= 2, { path: ["options"] })
  .refine(({ options }) => new Set(options.map(({ id }) => id)).size === options.length, {
    path: ["options"],
  })
  .transform((question) =>
    question.type === "choice" ? question : { ...question, options: [], allowMultiple: false },
  );
export type QuestionInput = z.infer<typeof questionInputSchema>;
export type Question = QuestionInput & { id: string };

/** Sí o no, texto, o las opciones elegidas. */
const answerSchema = z.union([
  z.boolean(),
  z.string().trim().max(300),
  z.array(z.uuid()).max(MAX_OPTIONS),
]);
const answersSchema = z.record(z.uuid(), answerSchema);
export type Answer = z.infer<typeof answerSchema>;
/** Por id de pregunta. */
export type Answers = Record<string, Answer>;

const email = z.email().max(200);

export const groupInputSchema = z
  .object({
    name: line(NAME_MAX),
    maxSeats: z.number().int().min(1).max(MAX_SEATS),
    /** Número internacional, solo dígitos. */
    phone: z.string().regex(/^\d{8,15}$/).nullable(),
    email: email.nullable(),
    /** A quiénes se espera, si ya se sabe. */
    people: z.array(z.object({ id: z.uuid().optional(), name: line(NAME_MAX) })).max(MAX_SEATS),
  })
  .refine(({ people, maxSeats }) => people.length <= maxSeats, { path: ["people"] });
export type GroupInput = z.infer<typeof groupInputSchema>;
export const groupListSchema = z.array(groupInputSchema).min(1).max(MAX_NEW_GROUPS);

export type RsvpStatus = "pending" | "yes" | "no";
export type Person = {
  id: string;
  name: string;
  /** `couple`: la esperaban. `guest`: la sumó el grupo. */
  origin: "couple" | "guest";
  /** Vacío: todavía no respondieron. */
  isComing: boolean | null;
  hasArrived: boolean;
  answers: Answers;
};
export type GuestGroup = {
  id: string;
  /** `guest`: respondió por el link general. */
  source: "couple" | "guest";
  name: string;
  /** Identifica su link. */
  token: string;
  phone: string | null;
  email: string | null;
  maxSeats: number;
  status: RsvpStatus;
  respondedAt: string | null;
  message: string | null;
  /** Mesa que le toca. */
  table: string | null;
  people: Person[];
  answers: Answers;
};
/** `null` la saca. */
export const tableInputSchema = z.object({ table: line(40).nullable() });
export type GuestList = { groups: GuestGroup[]; questions: Question[] };

export const replyInputSchema = z.object({
  isComing: z.boolean(),
  /** Quién responde. Solo en el link general. */
  name: line(NAME_MAX).optional(),
  email: email.optional(),
  message: line(500).optional(),
  people: z
    .array(
      z.object({
        /** De quienes ya estaban cargados. */
        id: z.uuid().optional(),
        name: line(NAME_MAX),
        isComing: z.boolean(),
        answers: answersSchema,
      }),
    )
    .max(MAX_SEATS * 2),
  answers: answersSchema,
});
export type ReplyInput = z.infer<typeof replyInputSchema>;

/** Lo que necesita la página para mostrar la confirmación. */
export type Rsvp = {
  mode: Plan["guestModes"][number];
  maxSeats: number;
  /** Pasó la fecha límite o la boda. */
  isClosed: boolean;
  questions: Question[];
  /** Quien confirma recibe un QR para la entrada. */
  hasEntryCode: boolean;
  /** Vacío: entró por el link general. */
  group: Pick<GuestGroup, "name" | "email" | "status" | "message" | "people" | "answers"> | null;
};

export type PublicInvitation = {
  invitation: Invitation;
  /** Vacío: la invitación no pide confirmar. */
  rsvp: Rsvp | null;
  /** Vacío: no hay fotos de invitados. */
  album: Album | null;
  extras: Extras;
};

const isEmpty = (answer: Answer | undefined) =>
  answer === undefined || answer === "" || (Array.isArray(answer) && answer.length === 0);

function isValidAnswer({ type, options, allowMultiple, isRequired }: Question, answer: Answer | undefined) {
  if (isEmpty(answer)) return !isRequired;
  if (type === "yesNo") return typeof answer === "boolean";
  if (type === "text") return typeof answer === "string";
  return (
    Array.isArray(answer) &&
    (allowMultiple || answer.length === 1) &&
    new Set(answer).size === answer.length &&
    answer.every((id) => options.some((option) => option.id === id))
  );
}

/**
 * Lo que falta o no corresponde en una respuesta, como rutas de campos:
 * "name", "people", "people.0.answers.<pregunta>". La usan el front y el back.
 */
export function checkReply(
  reply: ReplyInput,
  { questions, maxSeats, isGeneral }: { questions: Question[]; maxSeats: number; isGeneral: boolean },
) {
  const invalid: string[] = [];
  if (isGeneral && !reply.name) invalid.push("name");
  if (isGeneral && !reply.email) invalid.push("email");
  if (!reply.isComing) return invalid;
  const coming = reply.people.filter((person) => person.isComing).length;
  if (coming < 1 || coming > maxSeats) invalid.push("people");
  for (const question of questions) {
    if (question.scope === "group") {
      if (!isValidAnswer(question, reply.answers[question.id])) invalid.push(`answers.${question.id}`);
      continue;
    }
    reply.people.forEach((person, index) => {
      if (person.isComing && !isValidAnswer(question, person.answers[question.id]))
        invalid.push(`people.${index}.answers.${question.id}`);
    });
  }
  return invalid;
}

/** Las respuestas con algo escrito, sin las de preguntas que ya no existen. */
export const givenAnswers = (questions: Question[], scope: Question["scope"], answers: Answers) =>
  questions.flatMap(({ id, scope: own }) => {
    const value = answers[id];
    return own === scope && value !== undefined && !isEmpty(value) ? [{ questionId: id, value }] : [];
  });
