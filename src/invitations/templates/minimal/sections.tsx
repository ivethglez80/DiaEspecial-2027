import { useFormatter, useTranslations } from "next-intl";
import type { FeatureContent } from "@/contract/invitation";
import { EnvelopeShell } from "../../base/envelope-shell";
import { clockTime, fitName } from "../../format";
import type { SectionProps, Sections } from "../../types";

function Discs() {
  return (
    <>
      <div aria-hidden="true" className="mn-disc" data-disc="one" />
      <div aria-hidden="true" className="mn-disc" data-disc="two" />
    </>
  );
}

export const Envelope: Sections["envelope"] = ({ invitation, children }) => {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <EnvelopeShell
      label={t("openLabel", { one: one.name, two: two.name })}
      duration={1400}
      cover={
        <div className="mn-cover">
          <div className="mn-cover-column">
            <div className="mn-stage">
              <Discs />
            </div>
          </div>
          <div className="mn-cover-text">
            <p className="inv-title">
              {one.name} &amp; {two.name}
            </p>
            <p>
              <span className="inv-button">{t("open")}</span>
            </p>
          </div>
        </div>
      }
    >
      {children}
    </EnvelopeShell>
  );
};

export function Hero({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const [one, two] = invitation.hosts;
  const size = (name: string) => fitName(name, { max: 21, width: 66, letter: 0.54, capital: 0.68 });
  return (
    <header>
      <h1 className="mn-stage">
        <Discs />
        <span className="mn-name top-[30cqw] left-(--inv-pad)" style={{ fontSize: size(one.name) }}>
          {one.name}
          <AltName name={one.altName} />
        </span>
        <span className="mn-name top-[64cqw] left-1/2 -translate-x-1/2 text-[12cqw]"> &amp; </span>
        <span
          className="mn-name top-[92cqw] right-(--inv-pad) text-right"
          style={{ fontSize: size(two.name) }}
        >
          {two.name}
          <AltName name={two.altName} />
        </span>
      </h1>
      <p className="px-(--inv-pad) pb-8 text-2xl leading-snug font-medium text-balance">
        {t("heroIntro")}
        <span className="block">
          {format.dateTime(new Date(invitation.eventAt), {
            dateStyle: "long",
            timeZone: invitation.timezone,
          })}
        </span>
      </p>
    </header>
  );
}

function AltName({ name }: { name?: string }) {
  if (!name) return null;
  return <span className="mt-1 block text-xl font-medium tracking-normal">{name}</span>;
}

export function EventDate({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const date = new Date(invitation.eventAt);
  const timeZone = invitation.timezone;
  return (
    <section className="inv-section pb-6!">
      <h2 className="text-xl">{t("dateTitle")}</h2>
      <p className="mt-1 text-[10cqw] leading-[1.1] font-semibold tracking-tight text-balance first-letter:uppercase">
        {format.dateTime(date, { weekday: "long", day: "numeric", month: "long", timeZone })}
      </p>
      <p className="mt-1 text-[10cqw] leading-[1.1] font-semibold tracking-tight">
        {format.dateTime(date, { timeStyle: "short", timeZone })}
      </p>
    </section>
  );
}

export function Schedule({ content }: SectionProps<FeatureContent<"schedule">>) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("scheduleTitle")}</h2>
      <ol className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-4 text-xl">
        {content.items.map(({ time, title }, index) => (
          <li key={index} className="col-span-2 grid grid-cols-subgrid">
            <time dateTime={time} className="font-semibold whitespace-nowrap tabular-nums">
              {format.dateTime(clockTime(time), { timeStyle: "short", timeZone: "UTC" })}
            </time>
            <span>{title}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Closing({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <footer className="mt-8 px-(--inv-pad) pb-28">
      <p className="text-2xl font-medium">{t("closing")}</p>
      <p className="inv-title mt-1">
        {one.name} &amp; {two.name}
      </p>
    </footer>
  );
}
