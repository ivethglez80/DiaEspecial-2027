// Los clientes, para el superadmin. Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import type { LocalizedText } from "./catalog.ts";
import type { Extras } from "./extras.ts";
import type { Invitation } from "./invitation.ts";

export const CLIENTS_PER_PAGE = 25;

/** Lo que llega mal se ignora: siempre hay algo para mostrar. */
export const clientSearchSchema = z.object({
  q: z.string().trim().max(100).catch(""),
  /** Solo quienes tienen una invitación vencida con archivos por borrar. */
  expired: z.enum(["1"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

export type ClientInvitation = {
  id: string;
  /** `null` si todavía no cargaron los nombres. */
  names: [string, string] | null;
  planName: LocalizedText;
  status: "unpaid" | "review" | "paid" | "published" | "expired";
  eventAt: string | null;
  timezone: string;
  /** Solo si se puede abrir ahora. */
  slug: string | null;
  /** Cuántos archivos guarda: los de la pareja y las fotos de los invitados. */
  files: { couple: number; guests: number };
  /** Hasta cuándo se le prometió a la pareja que podía descargar las fotos, si falta. */
  photosUntil: string | null;
  /** Se publicó alguna vez: se puede guardar una copia. */
  hasCopy: boolean;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  /** Lo que pagó, sin lo devuelto. */
  paidCents: number;
  /** Su carpeta en Cloudinary, si se usa. */
  folder: string | null;
  invitations: ClientInvitation[];
};

export type ClientPage = { clients: Client[]; total: number; page: number };

/** Para guardar una copia de la invitación completa. */
export type InvitationCopy = { invitation: Invitation; extras: Extras };
