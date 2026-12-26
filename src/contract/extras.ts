// Regalos, quiz, canciones, firmas y traducciones.
// Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import { LOCALES, type InvitationLocale } from "./invitation.ts";

const line = (max: number) => z.string().trim().min(1).max(max);

export const MAX_GIFTS = 60;
/** Por grupo, para que nadie reserve toda la lista. */
export const MAX_RESERVATIONS = 3;
export const MAX_QUIZ_QUESTIONS = 10;
export const MAX_QUIZ_OPTIONS = 4;
/** Por grupo. */
export const MAX_SONGS = 5;
export const MAX_ENTRIES = 3;

export const giftInputSchema = z.object({
  name: line(100),
  description: line(300).optional(),
  link: z.url({ protocol: /^https$/ }).max(500).optional(),
  /** Una imagen propia, subida antes. */
  imageUrl: z.string().max(200).optional(),
});
export type GiftInput = z.infer<typeof giftInputSchema>;
/** Lo que ve la pareja. */
export type Gift = GiftInput & { id: string; reservedBy: string | null };
/** Lo que ve un invitado: nunca quién lo reservó. */
export type GuestGift = GiftInput & { id: string; status: "free" | "taken" | "mine" };

export const quizInputSchema = z
  .object({
    text: line(200),
    options: z.array(z.object({ id: z.uuid(), text: line(100) })).min(2).max(MAX_QUIZ_OPTIONS),
    correctId: z.uuid(),
  })
  .refine(({ options }) => new Set(options.map(({ id }) => id)).size === options.length, {
    path: ["options"],
  })
  .refine(({ options, correctId }) => options.some(({ id }) => id === correctId), {
    path: ["correctId"],
  });
export type QuizInput = z.infer<typeof quizInputSchema>;
export type QuizQuestion = QuizInput & { id: string };

/** Opción elegida por pregunta. */
export const quizReplySchema = z.object({ answers: z.record(z.uuid(), z.uuid()) });
/** Las correctas viajan recién después de jugar. */
export type QuizResult = {
  score: number;
  total: number;
  answers: Record<string, { chosenId: string; correctId: string }>;
};
export type GuestQuiz = {
  questions: Omit<QuizQuestion, "correctId">[];
  /** Vacío: todavía no jugó. */
  result: QuizResult | null;
};

export const songInputSchema = z.object({ title: line(100), artist: line(80).optional() });
export const entryInputSchema = z.object({ text: line(500) });
type Authored = { id: string; author: string };
export type Song = z.infer<typeof songInputSchema> & Authored;
export type Entry = z.infer<typeof entryInputSchema> & Authored & { isHidden: boolean };
export const hideInputSchema = z.object({ isHidden: z.boolean() });
/** Para la pareja. */
export type Contributions = { songs: Song[]; entries: Entry[] };

/** Lo que se suma a la invitación. Vacío (`null`): esa sección no se muestra. */
export type Extras = {
  /** Con links por grupo, solo participa quien entró por el suyo. */
  needsGroupLink: boolean;
  /** Entró por el link de su grupo. */
  hasGroup: boolean;
  gifts: GuestGift[] | null;
  quiz: GuestQuiz | null;
  songs: { isOpen: boolean; items: (Song & { isMine: boolean })[] } | null;
  guestbook: (Omit<Entry, "isHidden"> & { isMine: boolean })[] | null;
  table: string | null;
  /** Idiomas para elegir, con el original primero. */
  locales: InvitationLocale[];
};
export const participantSchema = z.object({ name: line(80) });

/** Un texto de la pareja y su versión en otro idioma. */
export type Translation = {
  source: string;
  /** Vacío: falta traducir, y se muestra el original. */
  text: string;
};
export type TranslationList = {
  locales: { locale: InvitationLocale; texts: Translation[] }[];
};
export const TRANSLATION_MAX = 1200;
export const localeParam = z.enum(LOCALES);
export const translationInputSchema = z.object({
  texts: z
    .array(z.object({ source: z.string().min(1).max(TRANSLATION_MAX), text: z.string().trim().max(TRANSLATION_MAX) }))
    .max(400),
});
