"use client";

import { useTranslations } from "next-intl";
import type { FeatureKey } from "@/contract/invitation";
import { Link, usePathname } from "@/i18n/navigation";

const pages = [
  { path: "", key: "edit" },
  { path: "/invitados", key: "guests", feature: "rsvp" },
  { path: "/preguntas", key: "questions", feature: "rsvp" },
  { path: "/ingreso", key: "door", feature: "checkIn" },
  { path: "/fotos", key: "photos", feature: "guestPhotos" },
  { path: "/informe", key: "report" },
] as const satisfies { path: string; key: string; feature?: FeatureKey }[];

export function InvitationNav({ id, features }: { id: string; features: FeatureKey[] }) {
  const t = useTranslations("Panel.nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("label")} className="mt-6 border-b border-border">
      <ul className="-mx-3 flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {pages.filter((page) => !("feature" in page) || features.includes(page.feature)).map(({ path, key }) => {
          const href = `/panel/${id}${path}`;
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="flex h-12 items-center border-b-2 border-transparent px-3 whitespace-nowrap text-muted -outline-offset-2! hover:text-foreground aria-[current]:border-accent aria-[current]:text-foreground"
              >
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
