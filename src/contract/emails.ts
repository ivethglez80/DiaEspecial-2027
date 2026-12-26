// Textos de los emails, que edita el superadmin.
// Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import type { InvitationLocale } from "./invitation.ts";

/** Qué datos se pueden escribir entre llaves en cada email. */
export const EMAIL_VARIABLES = {
  rsvpYes: ["pareja", "fecha", "hora", "lugar", "direccion", "calendario"],
  rsvpNo: ["pareja"],
  reminder: ["pareja", "fecha", "hora", "lugar", "direccion", "mapa", "calendario"],
  photosInvite: ["pareja"],
  finalReport: ["pareja", "fotos"],
  photosExpiring: ["pareja", "fecha"],
  receiptReceived: ["pareja"],
  paymentApproved: ["pareja"],
  paymentRejected: ["pareja", "motivo"],
  draftExpiring: ["pareja"],
  confirmEmail: [],
  resetPassword: [],
} as const satisfies Record<string, readonly string[]>;
export type EmailType = keyof typeof EMAIL_VARIABLES;
export const EMAIL_TYPES = Object.keys(EMAIL_VARIABLES) as EmailType[];

export const EMAIL_SUBJECT_MAX = 150;
export const EMAIL_BODY_MAX = 3000;

export type EmailText = { subject: string; body: string };

export const emailTextSchema = (type: EmailType) => {
  const known: readonly string[] = EMAIL_VARIABLES[type];
  const text = (max: number) =>
    z
      .string()
      .trim()
      .min(1)
      .max(max)
      // Un dato mal escrito le llegaría tal cual a quien lo recibe.
      .refine((value) => [...value.matchAll(/\{([^{}]*)\}/g)].every(([, name]) => known.includes(name!)), {
        message: "variable",
      });
  return z.object({ subject: text(EMAIL_SUBJECT_MAX), body: text(EMAIL_BODY_MAX) });
};

export type AdminEmails = {
  /** Faltan las claves de Resend: no sale ninguno. */
  isConfigured: boolean;
  maxDailyEmails: number;
  reminderDays: number;
  texts: Record<EmailType, Record<InvitationLocale, EmailText & { isCustom: boolean }>>;
  failed: { id: string; type: string; recipient: string; subject: string; updatedAt: string }[];
};
