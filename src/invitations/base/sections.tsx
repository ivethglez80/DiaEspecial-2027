import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { getFeature, type FeatureContent } from "@/contract/invitation";
import { calendarLinks, clockTime, isUploaded } from "../format";
import type { SectionProps, Sections } from "../types";
import { CopyButton } from "@/components/copy-button";
import { CountdownClock } from "./countdown-clock";
import { EnvelopeShell } from "./envelope-shell";
import { MusicPlayer } from "./music-player";
import { PhotoAlbum } from "./photo-album";
import { Gifts, Guestbook, Quiz, Songs, Table } from "./guest-sections";
import { RsvpForm } from "./rsvp-form";
import {
  Faq,
  Godparents,
  Livestream,
  Lodging,
  Memorial,
  Parents,
  Party,
  Reception,
  Story,
  TeaCeremony,
  VenueBlock,
} from "./special-sections";

// Versión sencilla de cada sección. Toma colores, fuentes y alineación del
// modelo, y se usa cuando este no tiene una propia.

export function Hero({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <header className="inv-section">
      <p>{t("heroIntro")}</p>
      <h1 className="inv-title mt-4">
        {one.name} &amp; {two.name}
      </h1>
    </header>
  );
}

export function Message({ invitation }: SectionProps) {
  return (
    <section className="inv-section">
      <p className="text-2xl leading-relaxed text-pretty whitespace-pre-line">
        {invitation.message}
      </p>
    </section>
  );
}

export function EventDate({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const date = new Date(invitation.eventAt);
  const timeZone = invitation.timezone;
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("dateTitle")}</h2>
      <p className="mt-3">
        {format.dateTime(date, { dateStyle: "full", timeZone })}
      </p>
      <p>{format.dateTime(date, { timeStyle: "short", timeZone })}</p>
    </section>
  );
}

export function CalendarButtons({
  invitation,
  content,
}: SectionProps<FeatureContent<"calendar">>) {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  const { google, ics } = calendarLinks(
    invitation,
    content,
    t("calendarEvent", { one: one.name, two: two.name }),
  );
  return (
    <section className="inv-section pt-0!">
      <h2>{t("calendarTitle")}</h2>
      <div className="inv-buttons mt-3">
        <a href={google} target="_blank" rel="noopener" className="inv-button">
          Google Calendar
        </a>
        <a
          href={ics}
          download="invitacion.ics"
          className="inv-button"
          data-variant="quiet"
        >
          {t("calendarFile")}
        </a>
      </div>
    </section>
  );
}

export function Venue({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  return (
    <section className="inv-section">
      {/* Con la fiesta en otro lado, este es el lugar de la ceremonia. */}
      <h2 className="inv-title">{t(getFeature(invitation, "reception") ? "ceremonyTitle" : "venueTitle")}</h2>
      <VenueBlock venue={invitation.venue} />
    </section>
  );
}

export function Countdown({ invitation }: SectionProps<object>) {
  const t = useTranslations("Invitation.countdown");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <CountdownClock eventAt={invitation.eventAt} />
    </section>
  );
}

export function Schedule({ content }: SectionProps<FeatureContent<"schedule">>) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("scheduleTitle")}</h2>
      <ol className="mt-6 space-y-5">
        {content.items.map(({ time, title }, index) => (
          <li key={index}>
            <time dateTime={time} className="block font-semibold">
              {format.dateTime(clockTime(time), {
                timeStyle: "short",
                timeZone: "UTC",
              })}
            </time>
            {title}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function DressCode({
  content,
}: SectionProps<FeatureContent<"dressCode">>) {
  const t = useTranslations("Invitation");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("dressCodeTitle")}</h2>
      <p className="mt-3 text-xl">{content.style}</p>
      {content.note && <p className="mt-1">{content.note}</p>}
      <ColorDots colors={content.colors} />
    </section>
  );
}

export function ColorDots({ colors }: { colors: string[] }) {
  const t = useTranslations("Invitation");
  if (colors.length === 0) return null;
  return (
    <div
      role="img"
      aria-label={t("dressCodeColors")}
      className="mt-5 inline-flex flex-wrap gap-2.5"
    >
      {colors.map((color, index) => (
        <span
          key={index}
          style={{ backgroundColor: color }}
          className="size-7 rounded-full border border-black/10"
        />
      ))}
    </div>
  );
}

export function Gallery({ content }: SectionProps<FeatureContent<"gallery">>) {
  const t = useTranslations("Invitation");
  return (
    <section className="inv-section px-0!">
      <h2 className="inv-title px-(--inv-pad)">{t("galleryTitle")}</h2>
      <ul
        tabIndex={0}
        aria-label={t("galleryTitle")}
        className="inv-gallery mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-(--inv-pad) px-(--inv-pad) pb-4"
      >
        {content.photos.map((photo, index) => (
          <li key={index} className="w-[68cqw] shrink-0 snap-start">
            <Image
              src={photo.url}
              alt={photo.alt || t("photo", { number: index + 1 })}
              width={photo.width}
              height={photo.height}
              // Las que sube la pareja ya vienen achicadas.
              unoptimized={isUploaded(photo.url)}
              sizes="(max-width: 480px) 68vw, 326px"
              className="aspect-3/4 w-full object-cover"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Bank({ content }: SectionProps<FeatureContent<"bank">>) {
  const t = useTranslations("Invitation.bank");
  const rows = (["holder", "bank", "alias", "account"] as const).filter(
    (key) => content[key],
  );
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      {content.message && <p className="mt-3 text-pretty">{content.message}</p>}
      <dl className="mt-6 space-y-3">
        {rows.map((key) => (
          <div key={key}>
            <dt className="text-base">{t(key)}</dt>
            <dd className="font-semibold wrap-anywhere">
              {content[key]}
              {(key === "alias" || key === "account") && (
                <>
                  {" "}
                  <CopyButton
                    value={content[key] ?? ""}
                    label={t("copy")}
                    copiedLabel={t("copied")}
                  />
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function RsvpSection({ invitation, content, rsvp }: SectionProps<FeatureContent<"rsvp">>) {
  const t = useTranslations("Invitation.rsvp");
  const format = useFormatter();
  if (!rsvp) return null;
  const { group } = rsvp;
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      {group && rsvp.mode === "personalized" && (
        <p className="mt-3 text-xl">{t("group", { name: group.name, count: rsvp.maxSeats })}</p>
      )}
      {content.note && <p className="mt-3 text-pretty whitespace-pre-line">{content.note}</p>}
      {content.deadline && !rsvp.isClosed && (
        <p className="mt-3">
          {t("deadline", {
            date: format.dateTime(new Date(`${content.deadline}T12:00:00Z`), {
              day: "numeric",
              month: "long",
              timeZone: "UTC",
            }),
          })}
        </p>
      )}
      {!group && rsvp.mode === "personalized" ? (
        <p className="mt-6">{t("personalOnly")}</p>
      ) : (
        <RsvpForm rsvp={rsvp} hosts={invitation.hosts.map(({ name }) => name).join(" & ")} />
      )}
    </section>
  );
}

export function Closing({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <footer className="inv-section">
      <p>{t("closing")}</p>
      <p className="inv-title mt-3">
        {one.name} &amp; {two.name}
      </p>
    </footer>
  );
}

const Envelope: Sections["envelope"] = ({ invitation, children }) => {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <EnvelopeShell
      label={t("openLabel", { one: one.name, two: two.name })}
      cover={
        <div className="inv-cover grid place-content-center gap-8 px-8 text-center">
          <p className="inv-title">
            {one.name} &amp; {two.name}
          </p>
          <p>
            <span className="inv-button">{t("open")}</span>
          </p>
        </div>
      }
    >
      {children}
    </EnvelopeShell>
  );
};

function GuestPhotos({ album }: SectionProps<FeatureContent<"guestPhotos">>) {
  const t = useTranslations("Invitation.photos");
  if (!album || album.status === "closed") return null;
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <PhotoAlbum album={album} />
    </section>
  );
}

function Music({ content }: SectionProps<FeatureContent<"music">>) {
  const t = useTranslations("Invitation");
  return (
    <MusicPlayer
      key={content.url}
      url={content.url}
      playLabel={t("musicPlay", { title: content.title })}
      pauseLabel={t("musicPause")}
    />
  );
}

export const baseSections: Sections = {
  hero: Hero,
  message: Message,
  date: EventDate,
  venue: Venue,
  closing: Closing,
  envelope: Envelope,
  music: Music,
  countdown: Countdown,
  calendar: CalendarButtons,
  schedule: Schedule,
  dressCode: DressCode,
  gallery: Gallery,
  bank: Bank,
  rsvp: RsvpSection,
  guestPhotos: GuestPhotos,
  reception: Reception,
  parents: Parents,
  godparents: Godparents,
  party: Party,
  story: Story,
  memorial: Memorial,
  teaCeremony: TeaCeremony,
  lodging: Lodging,
  livestream: Livestream,
  faq: Faq,
  gifts: Gifts,
  quiz: Quiz,
  songs: Songs,
  guestbook: Guestbook,
  seating: Table,
};
