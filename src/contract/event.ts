// El día de la boda y después: fotos, ingreso e informe.
// Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import type { QuizQuestion } from "./extras.ts";
import type { Question } from "./guests.ts";

/** Entre todos los invitados. También mantiene el ZIP en un tamaño manejable. */
export const MAX_ALBUM_BYTES = 3 * 1024 ** 3;

/** Lo que necesita la página para mostrar las fotos de los invitados. */
export type Album = {
  /** Se abre el día de la boda y se cierra al terminar el plazo del plan. */
  status: "before" | "open" | "closed";
  /** Cuántas puede subir cada grupo. */
  maxPhotos: number;
  /** Con links por grupo, solo sube quien entró por el suyo. */
  needsGroupLink: boolean;
};
export type AlbumPhoto = {
  id: string;
  url: string;
  author: string;
  /** Para poder borrarla. */
  isMine: boolean;
};

/** Lo que ve la pareja. */
export type CouplePhoto = { id: string; url: string; author: string; isHidden: boolean };
export type PhotoList = {
  photos: CouplePhoto[];
  /** Hasta cuándo se asegura que estén. Vacío: falta la fecha de la boda. */
  downloadUntil: string | null;
  /** Ya se borraron. */
  isPurged: boolean;
};
export const photoInputSchema = z.object({ isHidden: z.boolean() });

/** Lista de la entrada: la abre quien tenga el link secreto, sin cuenta. */
export type Door = {
  hosts: string;
  groups: {
    id: string;
    name: string;
    people: { id: string; name: string; isExpected: boolean; hasArrived: boolean }[];
  }[];
  /** El grupo del QR que se acaba de leer. */
  selected: string | null;
};
export const arrivalSchema = z.object({ hasArrived: z.boolean() });

export type Report = {
  /** Grupos por respuesta. */
  groups: { yes: number; no: number; pending: number };
  people: {
    coming: number;
    /** Vacío: no usaron el ingreso con QR. */
    arrived: number | null;
  };
  questions: (Question & {
    /** Respuestas por opción, o "true" y "false" en las de sí o no. */
    totals: Record<string, number>;
    /** Las de texto, con quién la escribió. */
    texts: { author: string; text: string }[];
  })[];
  /** Vacío: el plan no las incluye. */
  photos: { count: number; downloadUntil: string | null; isPurged: boolean } | null;
  /** Vacío: no hay quiz. */
  quiz: {
    questions: (QuizQuestion & { totals: Record<string, number> })[];
    /** De quien más acertó a quien menos. */
    players: { name: string; score: number; total: number }[];
  } | null;
  /** Vacío: no hay lista de regalos. */
  gifts: { name: string; reservedBy: string | null }[] | null;
};
