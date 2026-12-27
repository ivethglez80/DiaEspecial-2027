// La invitación mientras la pareja la arma: se guarda de a un paso.
// Copia en el front: ver la nota de invitation.ts.
import { z } from "zod";
import { GUEST_MODES, type Plan } from "./catalog.ts";
import {
  FEATURE_KEYS,
  featureContent,
  hostsSchema,
  LOCALES,
  messageSchema,
  timezoneSchema,
  venueSchema,
  type FeatureKey,
  type Invitation,
} from "./invitation.ts";
import { fromLocalTime } from "./time.ts";

export const MAX_DRAFTS = 5;
/** Lo que entra por el server: Vercel corta un poco más arriba. */
export const MAX_BODY_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGE_BYTES = MAX_BODY_BYTES;
/** Si pasa de MAX_BODY_BYTES, el navegador la sube directo a Cloudinary. */
export const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
/** Canción incluida: música de dominio público, grabación propia. */
export const INCLUDED_MUSIC = "/demo/canon.mp3";

export const designInputSchema = z.object({
  planId: z.uuid(),
  template: z.string().min(1).max(40),
  palette: z.string().min(1).max(40),
  locale: z.enum(LOCALES),
  guestMode: z.enum(GUEST_MODES),
});
export type DesignInput = z.infer<typeof designInputSchema>;

export const eventInputSchema = z
  .object({
    hosts: hostsSchema,
    /** Hora del lugar, sin zona: "2027-10-16T17:00". */
    eventLocal: z.string().regex(/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/),
    timezone: timezoneSchema,
    venue: venueSchema,
    message: messageSchema.optional(),
  })
  .refine(
    ({ eventLocal, timezone }) => {
      const instant = fromLocalTime(eventLocal, timezone).getTime();
      return instant > Date.now() && instant < Date.now() + 10 * 366 * 86_400_000;
    },
    { path: ["eventLocal"] },
  );
export type EventInput = z.infer<typeof eventInputSchema>;

export const featureInputSchema = z.object({
  enabled: z.boolean(),
  /** Si no viene, se conserva lo que había. */
  content: z.unknown().optional(),
});

/** Contenido con el que arranca cada una. Las demás esperan los datos. */
const initialContent: Partial<Record<FeatureKey, unknown>> = {
  envelope: {},
  countdown: {},
  calendar: { durationHours: 8 },
  rsvp: { maxSeats: 4 },
  guestPhotos: {},
  checkIn: {},
  gifts: {},
  quiz: {},
  songs: {},
  guestbook: {},
  seating: {},
  translation: { locales: [] },
};

/** Suman trabajo o no son para todas las bodas: las prende la pareja. */
const OFF_BY_DEFAULT: FeatureKey[] = [
  "checkIn", "reception", "parents", "godparents", "party", "story", "memorial",
  "teaCeremony", "lodging", "livestream", "faq", "songs", "guestbook",
];
/** Las que llevan imágenes o música, y cuántos archivos guarda cada una. */
export const MEDIA_FEATURES = ["gallery", "music", "party", "gifts"] as const satisfies FeatureKey[];
export type MediaFeature = (typeof MEDIA_FEATURES)[number];

/** Las que tienen algo para completar, además de prenderse o apagarse. */
export const FORM_FEATURES = [
  "music",
  "calendar",
  "schedule",
  "dressCode",
  "gallery",
  "bank",
  "rsvp",
  "reception",
  "parents",
  "godparents",
  "party",
  "story",
  "memorial",
  "teaCeremony",
  "lodging",
  "livestream",
  "faq",
  "gifts",
] as const satisfies FeatureKey[];
export type FormFeature = (typeof FORM_FEATURES)[number];

export type Draft = Omit<DesignInput, "planId"> & {
  id: string;
  /** Pagada, es la copia del plan que se compró. */
  plan: Plan;
  payment: "unpaid" | "review" | "paid";
  /** Cuándo se borra si no se paga. */
  draftExpiresAt: string | null;
  publication: { slug: string; isPublished: boolean; expiresAt: string } | null;
  hosts: EventInput["hosts"] | null;
  eventLocal: string | null;
  eventAt: string | null;
  timezone: string;
  venue: EventInput["venue"] | null;
  message: string | null;
  features: Partial<Record<FeatureKey, { enabled: boolean; content?: unknown }>>;
  updatedAt: string;
};

/** Qué ve la pareja de cada funcionalidad de su plan. */
export function draftFeature(draft: Draft, key: FeatureKey) {
  const saved = draft.features[key];
  return {
    included: key in draft.plan.features,
    enabled: saved?.enabled ?? !OFF_BY_DEFAULT.includes(key),
    content: saved?.content ?? initialContent[key],
  };
}

export type DraftStep = "event" | FeatureKey;

/** Pasos que faltan completar. */
export function missingSteps(draft: Draft): DraftStep[] {
  const missing: DraftStep[] = [];
  // Después de la boda, una invitación ya publicada sigue completa.
  const eventIsPast =
    !draft.publication && draft.eventAt !== null && Date.parse(draft.eventAt) < Date.now();
  if (!draft.hosts || !draft.venue || !draft.eventAt || eventIsPast) missing.push("event");
  for (const key of FEATURE_KEYS) {
    const { included, enabled, content } = draftFeature(draft, key);
    if (included && enabled && !featureContent[key].safeParse(content).success) missing.push(key);
  }
  return missing;
}

/** Arma la invitación completando con `sample` lo básico que falte. */
export function draftToInvitation(
  draft: Draft,
  sample: Pick<Invitation, "hosts" | "eventAt" | "venue">,
): Invitation {
  const features = Object.fromEntries(
    FEATURE_KEYS.map((key) => [key, draftFeature(draft, key)]),
  ) as Invitation["features"];
  // Al bajar de plan, las fotos de más no se borran pero no se muestran.
  const photos = featureContent.gallery.safeParse(features.gallery?.content);
  const limit = draft.plan.features.gallery?.photos;
  if (features.gallery && photos.success && limit) {
    features.gallery.content = { photos: photos.data.photos.slice(0, limit) };
  }
  return {
    template: draft.template,
    palette: draft.palette,
    locale: draft.locale,
    hosts: draft.hosts ?? sample.hosts,
    eventAt: draft.eventAt ?? sample.eventAt,
    timezone: draft.timezone,
    venue: draft.venue ?? sample.venue,
    message: draft.message ?? undefined,
    features,
  };
}
