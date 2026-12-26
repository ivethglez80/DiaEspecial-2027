import { useFormatter, useTranslations } from "next-intl";
import type { ComponentType } from "react";
import { EnvelopeShell } from "../../base/envelope-shell";
import { baseSections } from "../../base/sections";
import { eventDay, fitName } from "../../format";
import type { SectionProps, Sections } from "../../types";

/** Un azulejo de 100 × 100. Los cuartos de círculo se completan con sus vecinos. */
function Tile() {
  return (
    <>
      <rect width="100" height="100" className="az-glaze" />
      {[0, 90, 180, 270].map((turn) => (
        <g key={turn} transform={`rotate(${turn} 50 50)`}>
          <path d="M50 50C39 38 39 21 50 9c11 12 11 29 0 41Z" className="az-blue" />
          <path d="M50 42c-4-7-4-15 0-22 4 7 4 15 0 22Z" className="az-glaze" />
          <path d="M50 50c4-12 11-19 23-23-4 12-11 19-23 23Z" className="az-pale" />
          <path d="M0 0h31A31 31 0 0 1 0 31Z" className="az-blue" />
          <path d="M0 0h23A23 23 0 0 1 0 23Z" className="az-sun" />
          <path d="M0 0h11A11 11 0 0 1 0 11Z" className="az-blue" />
        </g>
      ))}
      <circle cx="50" cy="50" r="6.5" className="az-sun" />
      <path d="M0 0H100V100H0Z" className="az-grout" />
    </>
  );
}

/** Pared de azulejos de tamaño fijo, o de `columns` a lo ancho. */
function Tiles({ id, columns, rows }: { id: string; columns?: number; rows?: number }) {
  const size = columns ? 100 : 76;
  return (
    <svg
      aria-hidden="true"
      viewBox={columns ? `0 0 ${columns * 100} ${(rows ?? 1) * 100}` : undefined}
      className="block size-full"
    >
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <g transform={`scale(${size / 100})`}>
            <Tile />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export const Envelope: Sections["envelope"] = ({ invitation, children }) => {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  // Los nombres pueden ir en dos renglones: manda la palabra más larga.
  const [longest] = `${one.name} ${two.name}`.split(" ").sort((a, b) => b.length - a.length);
  return (
    <EnvelopeShell
      label={t("openLabel", { one: one.name, two: two.name })}
      duration={1500}
      cover={
        <>
          <div className="az-door" data-side="left">
            <Tiles id="az-door-left" />
          </div>
          <div className="az-door" data-side="right">
            <Tiles id="az-door-right" />
          </div>
          <div className="az-plaque">
            <p
              className="inv-title"
              style={{ fontSize: fitName(longest, { max: 13, width: 94, letter: 0.56, capital: 0.74 }) }}
            >
              {one.name} <span className="block text-[0.7em]">&amp;</span> {two.name}
            </p>
            <p className="mt-5">
              <span className="inv-button">{t("open")}</span>
            </p>
          </div>
        </>
      }
    >
      {children}
    </EnvelopeShell>
  );
};

export function Hero({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const size = (name: string) => fitName(name, { max: 15, width: 60, letter: 0.56, capital: 0.74 });
  const [one, two] = invitation.hosts;
  const name = (host: typeof one) => (
    <span className="block" style={{ fontSize: size(host.name) }}>
      {host.name}
      {host.altName && <span className="mt-1 block text-lg">{host.altName}</span>}
    </span>
  );
  return (
    <header className="az-wall">
      <div className="absolute inset-0">
        <Tiles id="az-hero" columns={5} rows={8} />
      </div>
      <div className="az-arch">
        <p className="mx-auto max-w-[52cqw] text-balance">{t("heroIntro")}</p>
        <h1 className="az-names">
          {name(one)}
          <span className="block text-[8cqw]"> &amp; </span>
          {name(two)}
        </h1>
        <p className="text-balance">
          {format.dateTime(new Date(invitation.eventAt), { dateStyle: "long", timeZone: invitation.timezone })}
        </p>
      </div>
    </header>
  );
}

export function Message({ invitation }: SectionProps) {
  return (
    <section className="inv-section az-block">
      <p className="text-2xl leading-relaxed text-pretty whitespace-pre-line">{invitation.message}</p>
    </section>
  );
}

/** El día, en cerámicas como las de la numeración de las casas. */
export function EventDate({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const date = new Date(invitation.eventAt);
  const timeZone = invitation.timezone;
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("dateTitle")}</h2>
      <div aria-hidden="true" className="mt-6 flex justify-center gap-[2.5cqw]">
        {[...String(eventDay(invitation).day)].map((digit, index) => (
          <span key={index} className="az-digit">
            {digit}
          </span>
        ))}
      </div>
      <p className="mt-6 text-2xl font-semibold text-balance first-letter:uppercase">
        {format.dateTime(date, { dateStyle: "full", timeZone })}
      </p>
      <p className="text-xl">{format.dateTime(date, { timeStyle: "short", timeZone })}</p>
    </section>
  );
}

/** La sección de siempre, con una cenefa de azulejos arriba. */
function withBorder<Content>(id: string, Section: ComponentType<SectionProps<Content>>) {
  return function Bordered(props: SectionProps<Content>) {
    return (
      <>
        <Tiles id={id} columns={8} />
        <Section {...props} />
      </>
    );
  };
}
export const Venue = withBorder("az-venue", baseSections.venue);
export const Rsvp = withBorder("az-rsvp", baseSections.rsvp);

export function Closing({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <footer>
      <div className="inv-section">
        <p>{t("closing")}</p>
        <p className="inv-title mt-2 wrap-anywhere">
          {one.name} &amp; {two.name}
        </p>
      </div>
      <Tiles id="az-closing" columns={5} rows={2} />
    </footer>
  );
}
