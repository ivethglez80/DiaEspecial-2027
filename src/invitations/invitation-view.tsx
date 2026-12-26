import type { ComponentType, CSSProperties, ReactNode } from "react";
import { FEATURE_KEYS, getFeature, type Invitation } from "@/contract/invitation";
import { GuestProvider } from "./base/guest-provider";
import { LanguagePicker } from "./base/language-picker";
import { baseSections } from "./base/sections";
import { getManifest, loadTemplate } from "./templates";
import type {
  AlbumAccess,
  CoreKey,
  ExtrasAccess,
  FlowFeatureKey,
  RsvpAccess,
  SectionKey,
  SectionProps,
  Sections,
  Template,
} from "./types";
import "./invitation.css";

const CORE: readonly SectionKey[] = [
  "hero",
  "message",
  "date",
  "venue",
  "closing",
] satisfies CoreKey[];
const FLOW = FEATURE_KEYS.filter(
  (key): key is FlowFeatureKey => !["envelope", "music", "checkIn", "translation"].includes(key),
);

type Access = { rsvp?: RsvpAccess; album?: AlbumAccess; extras: ExtrasAccess };

/** Orden del modelo más las funcionalidades que todavía no conoce. */
function completeOrder(order: SectionKey[]): SectionKey[] {
  const body = order.filter((key) => key !== "closing");
  return [...body, ...FLOW.filter((key) => !order.includes(key)), "closing"];
}

function renderSection(
  key: SectionKey,
  sections: Sections,
  invitation: Invitation,
  { rsvp, album }: Omit<Access, "extras">,
): ReactNode {
  const isCore = CORE.includes(key);
  if (key === "message" && !invitation.message) return null;
  const content = isCore ? undefined : getFeature(invitation, key as FlowFeatureKey);
  if (content === null) return null;
  // `content` siempre corresponde a `key`; TypeScript no puede seguirlo acá.
  const Section = sections[key] as ComponentType<SectionProps<unknown>>;
  return (
    <Section
      key={key}
      invitation={invitation}
      content={content}
      rsvp={key === "rsvp" ? rsvp : undefined}
      album={key === "guestPhotos" ? album : undefined}
    />
  );
}

/** Modelo + funcionalidades + datos = invitación. */
export async function InvitationView({ invitation, extras, ...access }: Access & { invitation: Invitation }) {
  const manifest = getManifest(invitation.template);
  const template: Template = await loadTemplate(manifest.key);
  const sections: Sections = { ...baseSections, ...template.sections };
  const { colors } =
    manifest.palettes.find(({ key }) => key === invitation.palette) ??
    manifest.palettes[0];

  const music = getFeature(invitation, "music");
  const envelope = getFeature(invitation, "envelope");
  const page = (
    <div className={`inv-column ${template.columnClassName ?? ""}`}>
      {completeOrder(template.order).map((key) =>
        renderSection(key, sections, invitation, access),
      )}
    </div>
  );

  return (
    <div
      className={`inv ${template.className}`}
      style={
        {
          "--inv-paper": colors.paper,
          "--inv-ink": colors.ink,
          "--inv-accent": colors.accent,
          "--inv-on-accent": colors.onAccent,
          "--inv-soft": colors.soft,
          "--inv-line": colors.line,
          "--inv-metal": colors.metal,
        } as CSSProperties
      }
    >
      <GuestProvider access={extras}>
        {extras.locales.length > 1 && <LanguagePicker locales={extras.locales} />}
        {envelope ? (
          <sections.envelope invitation={invitation} content={envelope}>
            {page}
          </sections.envelope>
        ) : (
          page
        )}
        {music && <sections.music invitation={invitation} content={music} />}
      </GuestProvider>
    </div>
  );
}
