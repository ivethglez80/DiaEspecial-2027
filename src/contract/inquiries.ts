// Consultas desde el sitio. Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import { LOCALES } from "./invitation.ts";

/** Una consulta, o el botón de arrepentimiento. */
export const INQUIRY_KINDS = ["contact", "withdrawal"] as const;
export type InquiryKind = (typeof INQUIRY_KINDS)[number];

export const INQUIRY_MAX = { name: 100, email: 200, message: 2000 };

export const inquiryInputSchema = z
  .object({
    kind: z.enum(INQUIRY_KINDS),
    name: z.string().trim().min(1).max(INQUIRY_MAX.name),
    email: z.string().trim().toLowerCase().max(INQUIRY_MAX.email).pipe(z.email()),
    message: z.string().trim().max(INQUIRY_MAX.message),
    locale: z.enum(LOCALES),
    /** Campo invisible: solo lo completa un programa. */
    website: z.string().max(500),
    challenge: z.string().max(200),
    /** Lo que encontró el navegador: ver `Challenge`. */
    solution: z.string().max(20),
  })
  // Para arrepentirse no hay que explicar nada.
  .refine(({ kind, message }) => kind === "withdrawal" || message, { path: ["message"] });
export type InquiryInput = z.infer<typeof inquiryInputSchema>;

/**
 * Antes de enviar, el navegador busca un número que, pegado al desafío, dé
 * un SHA-256 que empiece con tantos bits en cero. A una persona le lleva un
 * instante; mandar miles de mensajes sale caro.
 */
export type Challenge = { challenge: string; bits: number };

export const INQUIRIES_PER_PAGE = 25;
export const INQUIRY_VIEWS = ["pending", "done", "spam"] as const;
export type InquiryView = (typeof INQUIRY_VIEWS)[number];
export const inquirySearchSchema = z.object({
  view: z.enum(INQUIRY_VIEWS).catch("pending"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});
export const inquiryUpdateSchema = z.object({ isDone: z.boolean(), isSpam: z.boolean() }).partial();

export type Inquiry = {
  id: string;
  code: string;
  kind: InquiryKind;
  name: string;
  email: string;
  message: string;
  locale: string;
  isSpam: boolean;
  isDone: boolean;
  createdAt: string;
};
export type InquiryPage = { inquiries: Inquiry[]; total: number; page: number };
