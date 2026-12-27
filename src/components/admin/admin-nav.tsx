"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const sections = [
  { href: "/admin", key: "summary" },
  { href: "/admin/pedidos", key: "orders" },
  { href: "/admin/clientes", key: "clients" },
  { href: "/admin/consultas", key: "inquiries" },
  { href: "/admin/metricas", key: "metrics" },
  { href: "/admin/planes", key: "plans" },
  { href: "/admin/modelos", key: "templates" },
  { href: "/admin/sponsors", key: "sponsors" },
  { href: "/admin/emails", key: "emails" },
  { href: "/admin/ajustes", key: "settings" },
] as const;

export function AdminNav() {
  const t = useTranslations("Admin");
  const pathname = usePathname();

  return (
    <nav aria-label={t("title")} className="border-b border-border">
      <ul className="mx-auto flex w-full max-w-5xl gap-1 overflow-x-auto px-3 [scrollbar-width:none]">
        {sections.map(({ href, key }) => {
          const isCurrent = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className="flex h-12 items-center border-b-2 border-transparent px-3 whitespace-nowrap text-muted -outline-offset-2! hover:text-foreground aria-[current]:border-accent aria-[current]:text-foreground"
              >
                {t(`nav.${key}`)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
