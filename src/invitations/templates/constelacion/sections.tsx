import { useFormatter, useTranslations } from "next-intl";
import type { FeatureContent, Invitation } from "@/contract/invitation";
import { EnvelopeShell } from "../../base/envelope-shell";
import { clockTime, fitName } from "../../format";
import type { SectionProps, Sections } from "../../types";
import { constellation, type Point } from "./stars";

const toPath = (points: Point[]) => points.map(({ x, y }, index) => `${index ? "L" : "M"}${x} ${y}`).join("");

function Star({ x, y, size }: Point & { size: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0-1C.1-.25.25-.1 1 0 .25.1.1.25 0 1-.1.25-.25.1-1 0-.25-.1-.1-.25 0-1Z"
    />
  );
}

function Constellation({ invitation }: { invitation: Invitation }) {
  const { points, branch } = constellation(
    invitation.hosts.map(({ name }) => name),
    invitation.eventAt,
  );
  return (
    <svg aria-hidden="true" viewBox="0 0 100 150" className="absolute inset-0 size-full overflow-visible">
      <g className="co-lines">
        <path pathLength="1" className="co-draw" d={toPath(points)} />
        <path pathLength="1" className="co-draw" d={toPath(branch)} />
      </g>
      <g className="co-stars">
        {[...points.slice(1, -1), branch[1]].map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r={index % 2 ? 0.9 : 1.2} />
        ))}
        <Star {...points[0]} size={4.4} />
        <Star {...points[points.length - 1]} size={4.4} />
      </g>
    </svg>
  );
}

/** Los nombres y su constelación. El sobre y la portada muestran lo mismo. */
function Stage({ invitation, as: Tag }: { invitation: Invitation; as: "h1" | "div" }) {
  const size = (name: string) => fitName(name, { max: 17, width: 80, letter: 0.55, capital: 0.74 });
  const [one, two] = invitation.hosts;
  return (
    <Tag className="co-stage">
      <Constellation invitation={invitation} />
      <span className="co-name bottom-[110cqw] left-(--inv-pad)" style={{ fontSize: size(one.name) }}>
        {one.name}
        {one.altName && <span className="block text-xl">{one.altName}</span>}
      </span>
      <span className="co-name top-[109cqw] right-(--inv-pad) text-right" style={{ fontSize: size(two.name) }}>
        <span className="sr-only"> &amp; </span>
        {two.name}
        {two.altName && <span className="block text-xl">{two.altName}</span>}
      </span>
    </Tag>
  );
}

export const Envelope: Sections["envelope"] = ({ invitation, children }) => {
  const t = useTranslations("Invitation");
  const [one, two] = invitation.hosts;
  return (
    <EnvelopeShell
      label={t("openLabel", { one: one.name, two: two.name })}
      duration={2100}
      cover={
        <div className="co-cover">
          <div className="co-cover-column">
            <Stage invitation={invitation} as="div" />
          </div>
          <p className="co-open">
            <span className="inv-button">{t("open")}</span>
          </p>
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
  return (
    <header>
      <Stage invitation={invitation} as="h1" />
      <p className="px-(--inv-pad) pb-8 text-2xl leading-snug text-balance">
        {t("heroIntro")}
        <span className="block text-(--inv-accent)">
          {format.dateTime(new Date(invitation.eventAt), { dateStyle: "long", timeZone: invitation.timezone })}
        </span>
      </p>
    </header>
  );
}

export function EventDate({ invitation }: SectionProps) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const date = new Date(invitation.eventAt);
  const timeZone = invitation.timezone;
  return (
    <section className="inv-section">
      <h2>{t("dateTitle")}</h2>
      <p className="co-big mt-1 text-balance first-letter:uppercase">
        {format.dateTime(date, { weekday: "long", day: "numeric", month: "long", timeZone })}
      </p>
      <p className="co-big text-(--inv-accent)">{format.dateTime(date, { timeStyle: "short", timeZone })}</p>
    </section>
  );
}

/** El programa también es una constelación: una estrella por momento. */
export function Schedule({ content }: SectionProps<FeatureContent<"schedule">>) {
  const t = useTranslations("Invitation");
  const format = useFormatter();
  const x = (index: number) => (index % 2 ? 78 : 22);
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("scheduleTitle")}</h2>
      <ol className="mt-6">
        {content.items.map(({ time, title }, index) => (
          <li key={index} className="relative min-h-24 pb-7 pl-20 last:min-h-0 last:pb-0">
            {index < content.items.length - 1 && (
              <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="co-lines absolute top-4 left-0 h-full w-14">
                <path d={`M${x(index)} 0L${x(index + 1)} 100`} vectorEffect="non-scaling-stroke" />
              </svg>
            )}
            <svg aria-hidden="true" viewBox="-1 -1 2 2" className="co-stars absolute top-1 size-6 -translate-x-1/2" style={{ left: `${(x(index) / 100) * 3.5}rem` }}>
              <Star x={0} y={0} size={1} />
            </svg>
            <time dateTime={time} className="block text-xl font-bold">
              {format.dateTime(clockTime(time), { timeStyle: "short", timeZone: "UTC" })}
            </time>
            {title}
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
    <footer className="inv-section pb-28!">
      <p>{t("closing")}</p>
      <p className="co-big mt-1 wrap-anywhere">
        {one.name} &amp; {two.name}
      </p>
    </footer>
  );
}
