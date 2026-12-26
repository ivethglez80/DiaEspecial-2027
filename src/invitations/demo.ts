import {
  FEATURE_KEYS,
  getFeature,
  invitationSchema,
  LOCALES,
  type FeatureKey,
  type Invitation,
  type InvitationLocale,
} from "@/contract/invitation";
import type { Gift, QuizQuestion } from "@/contract/extras";
import type { QuestionInput } from "@/contract/guests";
import { DEMO_PARAMS } from "./demo-path";
import { demoExtras, sampleGifts, sampleQuiz } from "./demo-extras";
import { findManifest } from "./templates";
import type { AlbumAccess, ExtrasAccess, RsvpAccess } from "./types";

type Texts = {
  hosts: Invitation["hosts"];
  message: string;
  schedule: [string, string, string, string, string];
  style: string;
  note: string;
  photos: [string, string, string, string];
  gift: string;
  music: string;
};

const texts: Record<InvitationLocale, Texts> = {
  es: {
    hosts: [{ name: "Julia" }, { name: "Martín" }],
    message:
      "Hace siete años nos conocimos en una fila para comprar helado. Hoy queremos celebrar todo lo que vino después, con vos.",
    schedule: ["Recepción", "Ceremonia en el jardín", "Cena", "Primer baile", "Fiesta hasta el amanecer"],
    style: "Elegante sport",
    note: "La ceremonia es sobre el pasto: mejor sin tacos finos.",
    photos: ["Atardecer en las sierras", "Una playa a la mañana", "Noche de luna en la montaña", "Colinas verdes"],
    gift: "Tu presencia es nuestro mejor regalo. Si querés ayudarnos con la luna de miel, podés hacerlo acá.",
    music: "Canon de Pachelbel",
  },
  en: {
    hosts: [{ name: "Emma" }, { name: "Noah" }],
    message:
      "Seven years ago we met in line for ice cream. Today we want to celebrate everything that came after, with you.",
    schedule: ["Welcome drinks", "Garden ceremony", "Dinner", "First dance", "Party until sunrise"],
    style: "Cocktail attire",
    note: "The ceremony is on the lawn, so thin heels are best left at home.",
    photos: ["Sunset over the hills", "A beach in the morning", "Moonlit mountains", "Green hills"],
    gift: "Your presence is the best gift. If you would like to help with our honeymoon, you can do it here.",
    music: "Pachelbel’s Canon",
  },
  pt: {
    hosts: [{ name: "Beatriz" }, { name: "Rafael" }],
    message:
      "Há sete anos nos conhecemos em uma fila para comprar sorvete. Hoje queremos celebrar tudo o que veio depois, com você.",
    schedule: ["Recepção", "Cerimônia no jardim", "Jantar", "Primeira dança", "Festa até o amanhecer"],
    style: "Esporte fino",
    note: "A cerimônia é no gramado: melhor evitar salto fino.",
    photos: ["Pôr do sol na serra", "Uma praia pela manhã", "Noite de lua na montanha", "Colinas verdes"],
    gift: "Sua presença é o nosso melhor presente. Se quiser ajudar com a lua de mel, pode fazer isso aqui.",
    music: "Cânone de Pachelbel",
  },
  it: {
    hosts: [{ name: "Giulia" }, { name: "Lorenzo" }],
    message:
      "Sette anni fa ci siamo conosciuti in fila per un gelato. Oggi vogliamo festeggiare tutto quello che è venuto dopo, con te.",
    schedule: ["Accoglienza", "Cerimonia in giardino", "Cena", "Primo ballo", "Festa fino all’alba"],
    style: "Elegante informale",
    note: "La cerimonia è sul prato: meglio evitare i tacchi a spillo.",
    photos: ["Tramonto sulle colline", "Una spiaggia al mattino", "Montagne al chiaro di luna", "Colline verdi"],
    gift: "La tua presenza è il regalo più bello. Se vuoi aiutarci con la luna di miele, puoi farlo qui.",
    music: "Canone di Pachelbel",
  },
  zh: {
    hosts: [
      { name: "李娜", altName: "Li Na" },
      { name: "王伟", altName: "Wang Wei" },
    ],
    message: "七年前，我们在买冰淇淋的队伍里相识。今天，想与您一起庆祝此后的每一天。",
    schedule: ["迎宾", "花园仪式", "晚宴", "第一支舞", "彻夜派对"],
    style: "半正式着装",
    note: "仪式在草坪上举行，建议不要穿细高跟鞋。",
    photos: ["山间日落", "清晨的海滩", "月光下的群山", "绿色山丘"],
    gift: "您的到来就是最好的礼物。如果您愿意支持我们的蜜月旅行，可以使用以下账户。",
    music: "帕赫贝尔《卡农》",
  },
};

/** Confirmación de muestra: se puede completar, pero no envía nada. */
export const sampleRsvp = (questions: QuestionInput[], maxSeats = 4, hasEntryCode = false): RsvpAccess => ({
  slug: null,
  mode: "general",
  maxSeats,
  isClosed: false,
  questions: questions.map((question, index) => ({
    id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
    ...question,
  })),
  hasEntryCode,
  group: null,
});

export const sampleAlbum = (maxPhotos = 20): AlbumAccess => ({
  slug: null,
  status: "open",
  maxPhotos,
  needsGroupLink: false,
});

/**
 * Regalos, quiz, canciones y firmas para mirar. Sin `own`, todo es de ejemplo;
 * en la vista previa de la pareja se muestra lo que ya cargó.
 */
export function sampleExtras(invitation: Invitation, own?: { gifts: Gift[]; quiz: QuizQuestion[] }): ExtrasAccess {
  const { locale } = invitation;
  const text = demoExtras[locale];
  const has = (key: FeatureKey) => getFeature(invitation, key) !== null;
  const { gifts, quiz } = own ?? { gifts: sampleGifts(locale), quiz: sampleQuiz(locale) };
  const mark = { id: "sample", isMine: false };
  return {
    slug: null,
    needsGroupLink: false,
    hasGroup: false,
    gifts:
      has("gifts") && gifts.length
        ? gifts.map(({ reservedBy, ...gift }) => ({ ...gift, status: reservedBy ? "taken" : "free" }))
        : null,
    quiz:
      has("quiz") && quiz.length
        ? { questions: quiz.map(({ id, text, options }) => ({ id, text, options })), result: null }
        : null,
    songs: has("songs") ? { isOpen: true, items: own ? [] : [{ ...mark, ...text.song }] } : null,
    guestbook: has("guestbook") ? (own ? [] : [{ ...mark, ...text.entry }]) : null,
    table: has("seating") ? text.table : null,
    // En la muestra, todos los textos existen en cada idioma.
    locales: !own && has("translation") ? [...LOCALES] : [locale],
  };
}

/** Un sábado de octubre, siempre en el futuro. */
function demoDate() {
  const now = new Date();
  const year = now.getUTCFullYear() + (now.getUTCMonth() >= 8 ? 1 : 0);
  const weekday = new Date(Date.UTC(year, 9, 15)).getUTCDay();
  return `${year}-10-${15 + ((6 - weekday + 7) % 7)}T17:00:00-03:00`;
}

/** Invitación de ejemplo, o `null` si el modelo pedido no existe. */
export function demoInvitation(
  locale: InvitationLocale,
  query: Record<string, string | string[] | undefined>,
): Invitation | null {
  const manifest = findManifest(String(query[DEMO_PARAMS.template]));
  if (!manifest) return null;
  const without = String(query[DEMO_PARAMS.without] ?? "").split(".");
  const text = texts[locale];
  const extra = demoExtras[locale];
  const times = ["16:30", "17:00", "20:00", "22:00", "23:00"];

  const content: Record<FeatureKey, unknown> = {
    envelope: {},
    music: { url: "/demo/canon.mp3", title: text.music },
    countdown: {},
    calendar: { durationHours: 10 },
    schedule: {
      items: text.schedule.map((title, index) => ({ time: times[index], title })),
    },
    dressCode: {
      style: text.style,
      note: text.note,
      colors: ["#7e22ce", "#8e4585", "#b87333", "#d4af37", "#808000", "#3f6f5f"],
    },
    gallery: {
      photos: text.photos.map((alt, index) => ({
        url: `/demo/paisaje-${index + 1}.webp`,
        alt,
        width: 900,
        height: 1200,
      })),
    },
    bank: {
      message: text.gift,
      holder: text.hosts.map(({ name }) => name).join(" & "),
      alias: "ejemplo.no.transferir",
    },
    rsvp: { maxSeats: 4 },
    guestPhotos: {},
    checkIn: {},
    reception: { time: "20:00", venue: { name: extra.reception, address: "Pilar, Buenos Aires" } },
    parents: extra.parents,
    godparents: {
      items: (["anillos", "velacion", "brindis"] as const).map((role, index) => ({ role, names: extra.godparents[index] })),
    },
    party: {
      people: (["bridesmaid", "groomsman", "bridesmaid", "page"] as const).map((role, index) => ({
        role,
        name: extra.party[index],
      })),
    },
    story: { items: extra.story },
    memorial: extra.memorial,
    teaCeremony: { time: "15:00", ...extra.tea },
    lodging: { items: extra.lodging, transport: extra.transport },
    livestream: { url: "https://example.com" },
    faq: { items: extra.faq },
    gifts: {},
    quiz: {},
    songs: {},
    guestbook: {},
    seating: {},
    translation: { locales: [] },
  };

  return invitationSchema.parse({
    template: manifest.key,
    palette: String(query[DEMO_PARAMS.palette]),
    locale,
    hosts: text.hosts,
    eventAt: demoDate(),
    timezone: "America/Argentina/Buenos_Aires",
    venue: { name: "Quinta Los Aromos", address: "Pilar, Buenos Aires" },
    message: text.message,
    features: Object.fromEntries(
      FEATURE_KEYS.map((key) => [
        key,
        { included: true, enabled: !without.includes(key), content: content[key] },
      ]),
    ),
  });
}
