"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { Sponsor } from "@/contract/catalog";
import { Link } from "@/i18n/navigation";
import { SponsorLogo } from "./sponsor-logo";
import { Badge, MoveButtons, moveItem, SaveErrorMessage, useSave } from "../ui";

export function SponsorList({ sponsors, visible }: { sponsors: Sponsor[]; visible: string[] }) {
  const t = useTranslations("Admin");
  const format = useFormatter();
  const { save, isSaving, error } = useSave();

  if (sponsors.length === 0) return <p className="text-muted">{t("sponsors.empty")}</p>;

  const day = (value: string) => format.dateTime(new Date(value), { dateStyle: "medium", timeZone: "UTC" });
  const period = ({ startsOn, endsOn }: Sponsor) => {
    if (startsOn && endsOn) return t("sponsors.between", { from: day(startsOn), to: day(endsOn) });
    if (startsOn) return t("sponsors.from", { from: day(startsOn) });
    return endsOn ? t("sponsors.until", { to: day(endsOn) }) : t("sponsors.always");
  };

  return (
    <>
      <SaveErrorMessage error={error} />
      <ul className="divide-y divide-border border-y border-border">
        {sponsors.map((sponsor, index) => (
          <li key={sponsor.id} className="flex flex-wrap items-center gap-4 py-4">
            <SponsorLogo url={sponsor.logoUrl} name="" />
            <div className="min-w-0 flex-1 basis-48">
              <p className="flex flex-wrap items-center gap-2">
                <Link href={`/admin/sponsors/${sponsor.id}`} className="text-lg font-semibold wrap-anywhere underline-offset-4 hover:underline">
                  {sponsor.name}
                </Link>
                {!visible.includes(sponsor.id) && <Badge quiet>{t("hidden")}</Badge>}
              </p>
              <p className="text-sm text-muted">{period(sponsor)}</p>
            </div>
            <MoveButtons
              name={sponsor.name}
              index={index}
              count={sponsors.length}
              disabled={isSaving}
              onMove={(to) =>
                save("PUT", "/admin/sponsors/order", {
                  ids: moveItem(sponsors, index, to).map(({ id }) => id),
                })
              }
            />
          </li>
        ))}
      </ul>
    </>
  );
}
