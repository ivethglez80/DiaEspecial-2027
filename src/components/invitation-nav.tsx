"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const pages = [
  { path: "", key: "edit" },
  { path: "/invitados", key: "guests" },
  { path: "/preguntas", key: "questions" },
] as const;

export function InvitationNav({ id }: { id: string }) {
  const t = useTranslations("Panel.nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("label")} className="mt-6 border-b border-border">
      <ul className="-mx-3 flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {pages.map(({ path, key }) => {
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
