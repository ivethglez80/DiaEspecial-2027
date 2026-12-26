import type { ComponentType, ReactNode } from "react";
import type { Album } from "@/contract/event";
import type { Extras } from "@/contract/extras";
import type { Rsvp } from "@/contract/guests";
import type {
  FeatureContent,
  FeatureKey,
  Invitation,
  InvitationLocale,
} from "@/contract/invitation";

/** La confirmación y a dónde se envía. Con `slug` vacío es una muestra. */
export type RsvpAccess = Rsvp & { slug: string | null; token?: string };

/** Las fotos de los invitados, con las mismas reglas. */
export type AlbumAccess = Album & { slug: string | null; token?: string };

/** Regalos, quiz, canciones y firmas. */
export type ExtrasAccess = Extras & {
  slug: string | null;
  token?: string;
  /** Una copia para guardar: se ve lo que hay, sin formularios ni avisos. */
  isCopy?: boolean;
};

export type SectionProps<Content = undefined> = {
  invitation: Invitation;
  content: Content;
  /** Solo le llega a la sección `rsvp`. */
  rsvp?: RsvpAccess;
  /** Solo le llega a la sección `guestPhotos`. */
  album?: AlbumAccess;
};

/** Partes que tiene toda invitación, sin importar el plan. */
export type CoreKey = "hero" | "message" | "date" | "venue" | "closing";
/** El sobre envuelve la página y la música flota: no van en el recorrido. */
export type OverlayKey = "envelope" | "music";
/** Sin sección propia: el QR se muestra al confirmar, y el idioma se elige arriba. */
export type SilentKey = "checkIn" | "translation";
export type FlowFeatureKey = Exclude<FeatureKey, OverlayKey | SilentKey>;
export type SectionKey = CoreKey | FlowFeatureKey;

export type Sections = {
  [K in CoreKey]: ComponentType<SectionProps>;
} & {
  [K in Exclude<FeatureKey, "envelope" | SilentKey>]: ComponentType<
    SectionProps<FeatureContent<K>>
  >;
} & {
  envelope: ComponentType<
    SectionProps<FeatureContent<"envelope">> & { children: ReactNode }
  >;
};

export type Template = {
  /**
   * Orden de la página. Las funcionalidades que falten se agregan solas antes
   * del cierre, así un modelo viejo muestra también las nuevas.
   */
  order: SectionKey[];
  /** Solo las secciones con diseño propio; el resto usa las de `base`. */
  sections: Partial<Sections>;
  /** Fuentes y estilos propios del modelo. */
  className: string;
  columnClassName?: string;
};

type Localized = Record<InvitationLocale, string>;

export type Palette = {
  key: string;
  name: Localized;
  colors: {
    /** Fondo de la página. */
    paper: string;
    /** Texto. Necesita buen contraste sobre `paper` y sobre `soft`. */
    ink: string;
    /** Bloques y botones destacados. */
    accent: string;
    /** Texto sobre `accent`. */
    onAccent: string;
    /** Tarjetas y bloques suaves. */
    soft: string;
    /** Líneas y detalles. */
    line: string;
    /** Segundo color de adorno, legible sobre `accent`. */
    metal: string;
  };
};

/** Lo que se muestra en el catálogo. No carga el diseño. */
export type TemplateManifest = {
  key: string;
  name: string;
  description: Localized;
  /** La primera es la predeterminada. */
  palettes: [Palette, ...Palette[]];
};

/** Captura del modelo, de 390 × 700. Cada modelo trae la suya. */
export const templateCover = (key: string) => `/templates/${key}/cover.webp`;
