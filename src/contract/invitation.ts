// CONTRATO entre el back y el front: qué datos tiene una invitación.
// El original está en DiaEspecialBack2027/src/contract. El front tiene una
// copia que se actualiza con `npm run sync:contract`: no editarla allá.
import { z } from "zod";

export const LOCALES = ["es", "en", "pt", "it", "zh"] as const;
export type InvitationLocale = (typeof LOCALES)[number];

const text = (max: number) => z.string().trim().min(1).max(max);
/** Archivo propio ("/fotos/1.jpg") o dirección https. */
const fileUrl = z.string().regex(/^(\/(?!\/)|https:\/\/)\S+$/);

const httpsUrl = z.url({ protocol: /^https$/ }).max(500);
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const venueSchema = z.object({
  name: text(80),
  address: text(160),
  mapUrl: httpsUrl.optional(),
});

/** De qué son padrinos. Los textos están en el front, en los cinco idiomas. */
export const GODPARENT_ROLES = [
  "honor", "velacion", "anillos", "arras", "lazo", "ramo", "pastel", "biblia", "brindis",
] as const;
export const PARTY_ROLES = ["bridesmaid", "groomsman", "page"] as const;

/** Personas por grupo, como mucho. */
export const MAX_SEATS = 20;

/**
 * Lo que necesita cada funcionalidad. Sumar una clave acá obliga a crear su
 * sección en el front: TypeScript avisa si falta.
 */
export const featureContent = {
  envelope: z.object({}),
  music: z.object({ url: fileUrl, title: text(80) }),
  countdown: z.object({}),
  calendar: z.object({ durationHours: z.number().min(1).max(48) }),
  schedule: z.object({
    items: z
      .array(
        z.object({
          time: clock,
          title: text(80),
        }),
      )
      .min(1)
      .max(12),
  }),
  dressCode: z.object({
    style: text(60),
    note: text(200).optional(),
    colors: z.array(z.string().regex(/^#[0-9a-f]{6}$/i)).max(12),
  }),
  gallery: z.object({
    photos: z
      .array(
        z.object({
          url: fileUrl,
          /** Descripción opcional. */
          alt: z.string().trim().max(140),
          width: z.number().int().positive(),
          height: z.number().int().positive(),
        }),
      )
      .min(1)
      .max(40),
  }),
  bank: z
    .object({
      message: text(300).optional(),
      holder: text(100),
      bank: text(80).optional(),
      alias: text(40).optional(),
      account: text(40).optional(),
    })
    .refine(({ alias, account }) => alias || account, { path: ["alias"] }),
  rsvp: z.object({
    /** Último día para responder, en el lugar de la boda. */
    deadline: z.iso.date().optional(),
    /** Personas por respuesta en el link general. */
    maxSeats: z.number().int().min(1).max(MAX_SEATS),
    note: text(300).optional(),
  }),
  /** Fotos que suben los invitados. */
  guestPhotos: z.object({}),
  /** Ingreso con QR. Necesita `rsvp`. */
  checkIn: z.object({}),
  /** El lugar principal pasa a ser la ceremonia, y este, la fiesta. */
  reception: z.object({ time: clock, venue: venueSchema }),
  /** De cada anfitrión, en el mismo orden. */
  parents: z
    .object({ one: text(120).optional(), two: text(120).optional() })
    .refine(({ one, two }) => one || two, { path: ["one"] }),
  godparents: z.object({
    items: z.array(z.object({ role: z.enum(GODPARENT_ROLES), names: text(120) })).min(1).max(12),
  }),
  /** Cortejo. */
  party: z.object({
    people: z
      .array(z.object({ name: text(60), role: z.enum(PARTY_ROLES), photo: fileUrl.optional() }))
      .min(1)
      .max(20),
  }),
  story: z.object({
    items: z
      .array(z.object({ title: text(80), date: text(40).optional(), text: text(500) }))
      .min(1)
      .max(10),
  }),
  memorial: z.object({ names: z.array(text(80)).min(1).max(12), message: text(300).optional() }),
  teaCeremony: z.object({
    time: clock,
    place: text(120).optional(),
    relatives: text(300).optional(),
    note: text(300).optional(),
  }),
  lodging: z
    .object({
      items: z
        .array(z.object({ name: text(80), note: text(200).optional(), link: httpsUrl.optional() }))
        .max(8),
      transport: text(500).optional(),
    })
    .refine(({ items, transport }) => items.length > 0 || transport, { path: ["items"] }),
  livestream: z.object({ url: httpsUrl, note: text(200).optional() }),
  faq: z.object({
    items: z.array(z.object({ question: text(160), answer: text(500) })).min(1).max(15),
  }),
  /** Lista de regalos con reserva. Los regalos tienen su tabla. */
  gifts: z.object({ message: text(300).optional() }),
  quiz: z.object({}),
  /** Los invitados piden canciones. */
  songs: z.object({}),
  /** Libro de firmas. */
  guestbook: z.object({}),
  /** Cada grupo ve su mesa. */
  seating: z.object({}),
  /** Idiomas a los que se traduce lo que escribe la pareja. */
  translation: z.object({ locales: z.array(z.enum(LOCALES)).max(LOCALES.length - 1) }),
};

export type FeatureKey = keyof typeof featureContent;
export const FEATURE_KEYS = Object.keys(featureContent) as FeatureKey[];
export type FeatureContent<K extends FeatureKey> = z.infer<
  (typeof featureContent)[K]
>;

export const hostSchema = z.object({
  name: text(40),
  /** El mismo nombre en otra escritura: 王伟 / Wang Wei. */
  altName: text(40).optional(),
});

export const hostsSchema = z.tuple([hostSchema, hostSchema]);

export const timezoneSchema = z.string().refine((zone) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
});

export const messageSchema = text(400);

export const invitationSchema = z.object({
  template: text(40),
  palette: text(40),
  locale: z.enum(LOCALES),
  /** Dos anfitriones, sin asumir "novio" y "novia". */
  hosts: hostsSchema,
  eventAt: z.iso.datetime({ offset: true }),
  timezone: timezoneSchema,
  venue: venueSchema,
  message: messageSchema.optional(),
  features: z.partialRecord(
    z.enum(FEATURE_KEYS as [FeatureKey, ...FeatureKey[]]),
    z.object({
      /** Lo que incluye el plan. */
      included: z.boolean(),
      /** Lo que la pareja quiere mostrar. */
      enabled: z.boolean(),
      content: z.unknown(),
    }),
  ),
});

export type Invitation = z.infer<typeof invitationSchema>;

/**
 * Contenido de una funcionalidad, o `null` si no se debe mostrar: no está en
 * el plan, la pareja la apagó o todavía no completó sus datos.
 */
export function getFeature<K extends FeatureKey>(
  invitation: Invitation,
  key: K,
): FeatureContent<K> | null {
  const feature = invitation.features[key];
  if (!feature?.included || !feature.enabled) return null;
  const result = featureContent[key].safeParse(feature.content);
  return result.success ? (result.data as FeatureContent<K>) : null;
}
