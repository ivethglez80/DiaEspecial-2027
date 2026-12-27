// Planes, modelos y sponsors: lo que define el superadmin.
// Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import { FEATURE_KEYS, LOCALES, type FeatureKey, type InvitationLocale } from "./invitation.ts";

/** Texto por idioma. Solo el español es obligatorio. */
const localizedText = (max: number) => {
  const optional = z.string().trim().min(1).max(max).optional();
  return z.object({
    es: z.string().trim().min(1).max(max),
    en: optional,
    pt: optional,
    it: optional,
    zh: optional,
  });
};
export type LocalizedText = z.infer<ReturnType<typeof localizedText>>;

export const localize = (text: LocalizedText, locale: InvitationLocale) =>
  text[locale] ?? text.es;

/** Emails que se asignan por plan. */
export const PLAN_EMAILS = ["rsvpYes", "rsvpNo", "reminder", "photosInvite"] as const;
export type PlanEmailKey = (typeof PLAN_EMAILS)[number];
/** Avisan sobre pagos o borrados: salen siempre, en todos los planes. */
export const REQUIRED_EMAILS = [
  "draftExpiring",
  "paymentStatus",
  "finalReport",
  "photosExpiring",
] as const;

export const GUEST_MODES = ["general", "personalized"] as const;

/** Días que se pueden asegurar las fotos de los invitados. */
export const MAX_PHOTO_DAYS = 365;
type Limit = { min: number; max: number; initial: number };
/** Topes que el superadmin fija en cada plan. */
export const featureLimits: Partial<Record<FeatureKey, Record<string, Limit>>> = {
  gallery: { photos: { min: 1, max: 40, initial: 10 } },
  /** Preguntas a medida. Con 0 solo se pregunta quiénes vienen. */
  rsvp: { questions: { min: 0, max: 20, initial: 10 } },
  guestPhotos: {
    /** Por grupo. */
    photos: { min: 1, max: 100, initial: 20 },
    /** Días después de la boda en que se asegura que siguen guardadas. */
    days: { min: 5, max: MAX_PHOTO_DAYS, initial: 30 },
  },
  /** Idiomas además del propio. */
  translation: { languages: { min: 1, max: LOCALES.length - 1, initial: LOCALES.length - 1 } },
};

const limitsSchema = (key: FeatureKey) =>
  z.strictObject(
    Object.fromEntries(
      Object.entries(featureLimits[key] ?? {}).map(([name, { min, max }]) => [
        name,
        z.number().int().min(min).max(max),
      ]),
    ),
  );

export const PLAN_TEXT_MAX = { name: 40, description: 200 };

export const planInputSchema = z.object({
  name: localizedText(PLAN_TEXT_MAX.name),
  description: localizedText(PLAN_TEXT_MAX.description),
  priceCents: z.number().int().min(100).max(1_000_000_000),
  validityDays: z.number().int().min(1).max(3650),
  guestModes: z.array(z.enum(GUEST_MODES)).min(1).max(GUEST_MODES.length),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  /** Una clave presente es una funcionalidad incluida, con sus topes. */
  features: z
    .strictObject(
      Object.fromEntries(
        FEATURE_KEYS.map((key) => [key, limitsSchema(key).optional()]),
      ),
    )
    .transform((value) => value as PlanFeatures),
  emails: z.array(z.enum(PLAN_EMAILS)).max(PLAN_EMAILS.length),
});
export type PlanFeatures = Partial<Record<FeatureKey, Record<string, number>>>;
export type PlanInput = z.infer<typeof planInputSchema>;
export type Plan = PlanInput & { id: string };

const httpsUrl = z.url({ protocol: /^https$/ }).max(500);

/** Un logo ya subido: nunca un archivo de otro sitio. */
const logoUrl = z
  .string()
  .regex(/^(\/api\/files|https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/v1\/[\w-]+)\/sponsors\/[\w-]+\.(jpg|png|webp)$/);

export const sponsorInputSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    logoUrl,
    linkUrl: httpsUrl.nullable(),
    /** Días completos, "2027-03-01". Vacío: sin límite. */
    startsOn: z.iso.date().nullable(),
    endsOn: z.iso.date().nullable(),
    isActive: z.boolean(),
  })
  .refine(({ startsOn, endsOn }) => !startsOn || !endsOn || startsOn <= endsOn, {
    path: ["endsOn"],
  });
export type SponsorInput = z.infer<typeof sponsorInputSchema>;
export type Sponsor = SponsorInput & { id: string };

export const templateListSchema = z
  .array(
    z.object({
      key: z.string().regex(/^[a-z0-9-]{1,40}$/),
      isActive: z.boolean(),
    }),
  )
  .max(200)
  .refine((list) => new Set(list.map(({ key }) => key)).size === list.length);
export type TemplateState = z.infer<typeof templateListSchema>[number];

const line = (max: number) => z.string().trim().min(1).max(max);
export const transferAccountSchema = z
  .object({
    holder: line(100),
    bank: line(80).optional(),
    alias: line(40).optional(),
    account: line(40).optional(),
  })
  .refine(({ alias, account }) => alias || account, { path: ["alias"] });
export type TransferAccount = z.infer<typeof transferAccountSchema>;

/** Quién vende. Sale en las páginas legales. */
export const businessSchema = z.object({
  name: line(120),
  taxId: line(20),
  address: line(200),
  email: z.string().trim().max(200).pipe(z.email()),
});
export type Business = z.infer<typeof businessSchema>;

export const settingsSchema = z.object({
  transferDiscountPercent: z.number().int().min(0).max(90),
  /** Vacío: no se ofrece pagar por transferencia. */
  transfer: transferAccountSchema.nullable(),
  /** Número internacional, solo dígitos: "5491122334455". */
  whatsapp: z.string().regex(/^\d{8,15}$/).nullable(),
  business: businessSchema.nullable(),
  /** Tope de Resend. Los avisos de pagos y de cuenta salen igual. */
  maxDailyEmails: z.number().int().min(1).max(100_000),
  /** Días antes de la boda en que sale el recordatorio. */
  reminderDays: z.number().int().min(1).max(30),
});
/** Se guarda de a partes. */
export const settingsInputSchema = settingsSchema.partial();
export type Settings = z.infer<typeof settingsSchema>;

/** Precio pagando por transferencia, redondeado al peso. */
export const transferPrice = (priceCents: number, discountPercent: number) =>
  Math.round((priceCents * (100 - discountPercent)) / 10_000) * 100;

/** Lo público: solo lo activo y vigente, en orden. */
export type Catalog = {
  plans: Plan[];
  templates: string[];
  sponsors: Pick<Sponsor, "id" | "name" | "logoUrl" | "linkUrl">[];
} & Pick<Settings, "transferDiscountPercent" | "whatsapp" | "business">;
