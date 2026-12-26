"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import type { FeatureKey } from "@/contract/invitation";
import { Link, usePathname } from "@/i18n/navigation";

const pages = [
  { path: "", key: "edit" },
  { path: "/invitados", key: "guests", feature: ["rsvp"] },
  { path: "/preguntas", key: "questions", feature: ["rsvp"] },
  { path: "/regalos", key: "gifts", feature: ["gifts"] },
  { path: "/quiz", key: "quiz", feature: ["quiz"] },
  { path: "/mensajes", key: "contributions", feature: ["guestbook", "songs"] },
  { path: "/traduccion", key: "translations", feature: ["translation"] },
  { path: "/ingreso", key: "door", feature: ["checkIn"] },
  { path: "/fotos", key: "photos", feature: ["guestPhotos"] },
  { path: "/informe", key: "report" },
] as const satisfies { path: string; key: string; feature?: readonly FeatureKey[] }[];

export function InvitationNav({ id, features }: { id: string; features: FeatureKey[] }) {
  const t = useTranslations("Panel.nav");
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  // En el celular no entran todas: que se vea en cuál estás.
  useEffect(() => {
    const current = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (list.current && current)
      list.current.scrollLeft += current.getBoundingClientRect().left - list.current.getBoundingClientRect().left - 48;
  }, [pathname]);
  return (
    <nav aria-label={t("label")} className="mt-6 border-b border-border">
      <ul ref={list} className="-mx-3 flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {pages.filter((page) => !("feature" in page) || page.feature.some((key) => features.includes(key))).map(({ path, key }) => {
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
