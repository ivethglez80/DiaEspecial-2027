import Image from "next/image";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import type { FeatureContent } from "@/contract/invitation";
import { Drawing } from "../../base/drawing";
import { EnvelopeShell } from "../../base/envelope-shell";
import { ColorDots } from "../../base/sections";
import { CountdownClock } from "../../base/countdown-clock";
import { clockTime, eventDay, fitName } from "../../format";
import type { SectionProps, Sections } from "../../types";

const art = (name: string) => `/templates/nikole/${name}.webp`;

export const Envelope: Sections["envelope"] = ({ invitation, children }) => {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <EnvelopeShell
      label={t("openLabel", { one: one.name, two: two.name })}
      duration={1600}
      cover={
        <>
          <div className="nk-flap" data-side="bottom" />
          <div className="nk-flap" data-side="top">
            <Names invitation={invitation} className="nk-envelope-text" max={17} width={80} />
          </div>
          <Image src={art("seal")} alt="" width={360} height={360} loading="eager" className="nk-seal" />
          <p className="nk-hint">{t("open")}</p>
        </>
      }
    >
      {children}
    </EnvelopeShell>
  );
};

function Names({
  invitation,
  max,
  width,
  className = "",
}: Pick<SectionProps, "invitation"> & {
  max: number;
  width: number;
  className?: string;
}) {
  const [one, two] = invitation.hosts;
  // El mismo tamaño para los dos: manda el nombre más largo.
  const sizes = [one, two].map(({ name }) => fitName(name, { max, width, letter: 0.45, capital: 1 }));
  const fontSize = `min(${sizes.join(", ")})`;
  return (
    <span className={`block font-(family-name:--inv-display) leading-tight ${className}`}>
      <Name host={one} fontSize={fontSize} />
      <span className="block text-3xl">&amp;</span>
      <Name host={two} fontSize={fontSize} />
    </span>
  );
}

function Name({
  host,
  fontSize,
}: {
  host: SectionProps["invitation"]["hosts"][number];
  fontSize: string;
}) {
  return (
    <span className="block">
      <span className="block" style={{ fontSize }}>
        {host.name}
      </span>
      {host.altName && (
        <span className="block font-(family-name:--inv-body) text-lg">{host.altName}</span>
      )}
    </span>
  );
}

export function Hero({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  return (
    <header className="px-[8cqw] pt-[10cqw] pb-14">
      <div className="nk-paper relative flex aspect-9/16 -rotate-2 flex-col items-center justify-center pr-[4cqw] pl-[22cqw]">
        <Drawing src={art("border")} className="absolute inset-0" />
        <p className="relative leading-snug text-balance">{t("heroIntro")}</p>
        <h1 className="relative mt-6">
          <Names invitation={invitation} max={15} width={54} />
        </h1>
      </div>
    </header>
  );
}

export function Message({ invitation }: SectionProps) {
  return (
    <section className="inv-section">
      <Drawing src={art("garland")} className="mx-auto mb-8 h-20 w-full" />
      <p className="text-2xl leading-snug text-pretty whitespace-pre-line">
        {invitation.message}
      </p>
    </section>
  );
}

/** Primer día de la semana según el idioma: 1 = lunes, 7 = domingo. */
function firstWeekday(locale: string) {
  return locale === "en" || locale === "pt" ? 7 : 1;
}

export function BigDay({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const locale = useLocale();
  const { year, month, day } = eventDay(invitation);
  const utc = (date: number) => new Date(Date.UTC(year, month - 1, date));
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const start = firstWeekday(locale) % 7;
  const offset = (utc(1).getUTCDay() - start + 7) % 7;
  const date = new Date(invitation.eventAt);
  const timeZone = invitation.timezone;

  return (
    <section className="inv-section">
      <div className="nk-paper px-6 py-8">
        <h2 className="inv-title">{t("dateTitle")}</h2>
        <p className="mt-3 text-2xl leading-snug text-balance first-letter:uppercase">
          {format.dateTime(date, { dateStyle: "full", timeZone })}
        </p>
        <p className="text-2xl">{format.dateTime(date, { timeStyle: "short", timeZone })}</p>
        {/* El calendario repite la fecha de arriba: los lectores lo saltean. */}
        <div aria-hidden="true" className="mx-auto mt-5 grid max-w-72 grid-cols-7 text-lg">
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className="font-bold">
              {format.dateTime(utc(1 - offset + index), { weekday: "narrow", timeZone: "UTC" })}
            </span>
          ))}
          {Array.from({ length: days }, (_, index) => (
            <span
              key={index}
              style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={`mx-auto grid size-8 place-items-center rounded-full ${
                index + 1 === day ? "bg-(--inv-accent) text-(--inv-on-accent)" : ""
              }`}
            >
              {index + 1}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Countdown({ invitation }: SectionProps<object>) {
  const t = useTranslations("Invitation.countdown");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <CountdownClock eventAt={invitation.eventAt} />
      <Drawing src={art("pair")} className="mx-auto mt-10 h-24 w-48" />
    </section>
  );
}

export function Schedule({ content }: SectionProps<FeatureContent<"schedule">>) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  return (
    <section className="inv-section">
      <div className="nk-paper px-6 py-10">
        <h2 className="inv-title">{t("scheduleTitle")}</h2>
        <Drawing src={art("lily")} className="mx-auto mt-4 h-32 w-28" />
        <ol className="mt-8 ml-2 border-l-2 border-current text-left">
          {content.items.map(({ time, title }, index) => (
            <li key={index} className="relative pb-7 pl-7 last:pb-0">
              <span aria-hidden="true" className="absolute top-3 -left-[7px] size-3 rounded-full bg-current" />
              <time dateTime={time} className="block font-bold">
                {format.dateTime(clockTime(time), { timeStyle: "short", timeZone: "UTC" })}
              </time>
              {title}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function DressCode({ content }: SectionProps<FeatureContent<"dressCode">>) {
  const t = useTranslations("Invitation");
  return (
    <section className="inv-section pb-20!">
      <div className="nk-paper p-1.5 pb-14">
        <div className="px-5 pt-8">
          <h2 className="inv-title">{t("dressCodeTitle")}</h2>
          <p className="mt-2 text-2xl">{content.style}</p>
          {content.note && <p className="mt-1 leading-snug text-pretty">{content.note}</p>}
          <ColorDots colors={content.colors} />
        </div>
      </div>
      <div className="relative mx-auto -mt-12 grid size-28 place-items-center rounded-full border-2 border-(--inv-metal) bg-(--inv-accent) text-(--inv-metal) outline-4 outline-(--inv-accent)">
        <Drawing src={art("couple")} className="h-20 w-14" />
      </div>
    </section>
  );
}

export function Closing({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  return (
    <footer className="relative mt-10 bg-(--inv-accent) px-(--inv-pad) pt-16 pb-28 text-(--inv-metal) shadow-[0_0_0_100vmax_var(--inv-accent)] [clip-path:inset(0_-100vmax)]">
      <Drawing src={art("arch")} className="mx-auto h-44 w-60" />
      <p className="mt-6 text-2xl text-(--inv-on-accent)">{t("closing")}</p>
      <p className="mt-8">
        <Names invitation={invitation} max={22} width={80} />
      </p>
    </footer>
  );
}
