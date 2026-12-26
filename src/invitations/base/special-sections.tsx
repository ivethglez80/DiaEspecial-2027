import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import type { FeatureContent, Invitation } from "@/contract/invitation";
import { clockTime, isUploaded, mapLink } from "../format";
import type { SectionProps } from "../types";

// Secciones que no todas las bodas usan. Igual que las demás, toman colores,
// fuentes y alineación del modelo.

export function VenueBlock({ venue }: Pick<Invitation, "venue">) {
  const t = useTranslations("Invitation");
  return (
    <>
      <p className="mt-3 text-xl font-semibold">{venue.name}</p>
      <p>{venue.address}</p>
      <a href={mapLink({ venue })} target="_blank" rel="noopener" className="inv-button mt-5">
        {t("venueMap")}
      </a>
    </>
  );
}

function Clock({ time }: { time: string }) {
  const format = useFormatter();
  return <time dateTime={time}>{format.dateTime(clockTime(time), { timeStyle: "short", timeZone: "UTC" })}</time>;
}

export function Reception({ content }: SectionProps<FeatureContent<"reception">>) {
  const t = useTranslations("Invitation");
  return (
    <section className="inv-section pt-0!">
      <h2 className="inv-title">{t("reception.title")}</h2>
      <p className="mt-3 text-xl">
        <Clock time={content.time} />
      </p>
      <VenueBlock venue={content.venue} />
    </section>
  );
}

export function Parents({ invitation, content }: SectionProps<FeatureContent<"parents">>) {
  const t = useTranslations("Invitation.parents");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <dl className="mt-6 space-y-5">
        {([content.one, content.two] as const).map(
          (names, index) =>
            names && (
              <div key={index}>
                <dt className="text-base">{t("of", { name: invitation.hosts[index as 0 | 1].name })}</dt>
                <dd className="text-xl font-semibold text-balance">{names}</dd>
              </div>
            ),
        )}
      </dl>
    </section>
  );
}

export function Godparents({ content }: SectionProps<FeatureContent<"godparents">>) {
  const t = useTranslations("Invitation.godparents");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <dl className="mt-6 space-y-5">
        {content.items.map(({ role, names }, index) => (
          <div key={index}>
            <dt className="text-base">{t(`roles.${role}`)}</dt>
            <dd className="text-xl font-semibold text-balance">{names}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Party({ content }: SectionProps<FeatureContent<"party">>) {
  const t = useTranslations("Invitation.party");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-7 [justify-content:var(--inv-justify,start)]">
        {content.people.map(({ name, role, photo }, index) => (
          <li key={index} className="w-[calc(50%-0.5rem)]">
            {photo && (
              <Image
                src={photo}
                alt=""
                width={400}
                height={400}
                unoptimized={isUploaded(photo)}
                className="mb-2 aspect-square w-full object-cover"
              />
            )}
            <p className="leading-snug font-semibold wrap-anywhere">{name}</p>
            <p className="text-base">{t(`roles.${role}`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Story({ content }: SectionProps<FeatureContent<"story">>) {
  const t = useTranslations("Invitation.story");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <ol className="mt-6 space-y-8">
        {content.items.map(({ title, date, text }, index) => (
          <li key={index}>
            {date && <p className="text-base">{date}</p>}
            <h3 className="text-xl font-semibold text-balance">{title}</h3>
            <p className="mt-1 text-pretty whitespace-pre-line">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Memorial({ content }: SectionProps<FeatureContent<"memorial">>) {
  const t = useTranslations("Invitation.memorial");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <ul className="mt-4 text-xl font-semibold">
        {content.names.map((name, index) => (
          <li key={index}>{name}</li>
        ))}
      </ul>
      {content.message && <p className="mt-4 text-pretty whitespace-pre-line">{content.message}</p>}
    </section>
  );
}

export function TeaCeremony({ content }: SectionProps<FeatureContent<"teaCeremony">>) {
  const t = useTranslations("Invitation.teaCeremony");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <p className="mt-3 text-xl font-semibold">
        <Clock time={content.time} />
      </p>
      {content.place && <p>{content.place}</p>}
      {content.relatives && (
        <p className="mt-4 text-pretty whitespace-pre-line">
          <span className="block text-base">{t("relatives")}</span>
          {content.relatives}
        </p>
      )}
      {content.note && <p className="mt-4 text-pretty whitespace-pre-line">{content.note}</p>}
    </section>
  );
}

export function Lodging({ content }: SectionProps<FeatureContent<"lodging">>) {
  const t = useTranslations("Invitation.lodging");
  return (
    <section className="inv-section">
      {content.items.length > 0 && (
        <>
          <h2 className="inv-title">{t("title")}</h2>
          <ul className="mt-6 space-y-6">
            {content.items.map(({ name, note, link }, index) => (
              <li key={index}>
                <p className="text-xl font-semibold wrap-anywhere">{name}</p>
                {note && <p className="text-pretty">{note}</p>}
                {link && (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener"
                    aria-label={t("linkOf", { name })}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    {t("link")}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {content.transport && (
        <div className={content.items.length ? "mt-10" : ""}>
          <h2 className="inv-title">{t("transport")}</h2>
          <p className="mt-3 text-pretty whitespace-pre-line">{content.transport}</p>
        </div>
      )}
    </section>
  );
}

export function Livestream({ content }: SectionProps<FeatureContent<"livestream">>) {
  const t = useTranslations("Invitation.livestream");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <p className="mt-3 text-pretty">{content.note ?? t("intro")}</p>
      <a href={content.url} target="_blank" rel="noopener" className="inv-button mt-5">
        {t("watch")}
      </a>
    </section>
  );
}

export function Faq({ content }: SectionProps<FeatureContent<"faq">>) {
  const t = useTranslations("Invitation.faq");
  return (
    <section className="inv-section">
      <h2 className="inv-title">{t("title")}</h2>
      <div className="mt-6 border-t border-(--inv-line) text-left">
        {content.items.map(({ question, answer }, index) => (
          <details key={index} className="group border-b border-(--inv-line)">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-2 leading-snug font-semibold [&::-webkit-details-marker]:hidden">
              {question}
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 fill-none stroke-current stroke-2 transition-transform group-open:rotate-180">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <p className="pb-4 text-pretty whitespace-pre-line">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
