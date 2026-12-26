// Números del negocio, para el superadmin.
// Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import type { LocalizedText } from "./catalog.ts";

export const METRIC_PERIODS = [30, 90, 365] as const;
export type MetricPeriod = (typeof METRIC_PERIODS)[number];
export const metricPeriod = z.coerce.number().pipe(z.literal(METRIC_PERIODS)).catch(30);

export type Metrics = {
  days: MetricPeriod;
  /** Los últimos doce, con el actual al final: "2027-03". */
  months: { month: string; cents: number }[];
  /** Lo cobrado en el período, sin lo devuelto. */
  cents: number;
  /** Lo mismo en el período anterior, de igual largo. */
  previousCents: number;
  /** Pedidos pagados, con las subidas de plan. */
  sales: number;
  funnel: {
    /** Una por persona y visita a la página de inicio. */
    visits: number;
    clients: number;
    /** También los borradores que ya se borraron. */
    drafts: number;
    paid: number;
  };
  plans: { name: LocalizedText; count: number; cents: number }[];
  methods: { method: "transfer" | "mercadopago"; count: number; cents: number }[];
  templates: { key: string; count: number }[];
  sponsors: { id: string; name: string; clicks: number }[];
};

/** Sin sponsor: entró a la página de inicio. */
export const visitSchema = z.object({ sponsorId: z.uuid().optional() });
