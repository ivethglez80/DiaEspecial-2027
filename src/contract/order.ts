// Pagos y publicación. Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import type { LocalizedText, Plan, TransferAccount } from "./catalog.ts";

/** Horas para pagar antes de que se borre un borrador. */
export const DRAFT_HOURS = 24;
export const MAX_RECEIPT_BYTES = 4 * 1024 * 1024;

export const PAYMENT_METHODS = ["transfer", "mercadopago"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const orderInputSchema = z.object({
  method: z.enum(PAYMENT_METHODS),
  planId: z.uuid(),
  /** El total que vio la pareja: si cambió, no se le cobra otra cosa. */
  totalCents: z.number().int().positive(),
});
export type OrderInput = z.infer<typeof orderInputSchema>;

export type Order = {
  id: string;
  planName: LocalizedText;
  isUpgrade: boolean;
  method: PaymentMethod;
  totalCents: number;
  status: "pending" | "review" | "paid" | "cancelled";
  /** Por qué se rechazó el último comprobante. */
  note: string | null;
};

/** Un plan que se puede pagar ahora, con lo que cuesta por cada medio. */
export type Quote = { plan: Plan } & Record<PaymentMethod, number>;

export type Checkout = {
  /** El pedido abierto, si hay uno. */
  order: Order | null;
  /** Sin pagar: el plan elegido. Pagada: los planes a los que puede subir. */
  quotes: Quote[];
  transfer: TransferAccount | null;
  mercadopago: boolean;
};

export type AdminOrder = Order & {
  attention: "orphan" | "duplicate" | "amount" | "refunded" | null;
  customerName: string;
  customerEmail: string;
  invitationName: string;
  createdAt: string;
  payments: {
    id: string;
    hasReceipt: boolean;
    externalId: string | null;
    amountCents: number;
    status: "pending" | "approved" | "rejected" | "refunded";
    note: string | null;
    createdAt: string;
  }[];
};

export const rejectInputSchema = z.object({ note: z.string().trim().min(1).max(300) });

export const SLUG_MAX = 60;
export const publishInputSchema = z.object({
  slug: z
    .string()
    .min(3)
    .max(SLUG_MAX)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
});

/** "Sofía" y "Tomás": "sofia-tomas". Vacío si no quedan letras latinas. */
export const suggestSlug = (names: string[]) =>
  names
    .join("-")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, SLUG_MAX)
    .replace(/^-+|-+$/g, "");
