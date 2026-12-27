import { CatchUp, type Tasks } from "@/components/admin/catch-up";
import type { Plan, Sponsor, TemplateState } from "@/contract/catalog";
import { Link } from "@/i18n/navigation";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("title");

export default async function AdminPage({ params }: PageProps<"/[locale]/admin">) {
  const { t } = await adminPage(params);
  const [{ clients, orders, expired, inquiries }, plans, templates, sponsors, tasks] = await Promise.all([
    apiGet<{ clients: number; orders: number; expired: number; inquiries: number }>("/admin/summary"),
    apiGet<Plan[]>("/admin/plans"),
    apiGet<TemplateState[]>("/admin/templates"),
    apiGet<Sponsor[]>("/admin/sponsors"),
    apiGet<Tasks>("/admin/tasks"),
  ]);
  const active = (list: { isActive: boolean }[]) => list.filter(({ isActive }) => isActive).length;
  const rows = [
    { href: "/admin/pedidos", text: t("pendingOrders", { count: orders }) },
    { href: "/admin/consultas", text: t("pendingInquiries", { count: inquiries }) },
    { href: "/admin/clientes", text: t("clients", { count: clients }) },
    ...(expired > 0 ? [{ href: "/admin/clientes?vencidas=1", text: t("expiredFiles", { count: expired }) }] : []),
    { href: "/admin/planes", text: t("activePlans", { count: active(plans) }) },
    { href: "/admin/modelos", text: t("activeTemplates", { count: active(templates) }) },
    { href: "/admin/sponsors", text: t("activeSponsors", { count: active(sponsors) }) },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
      <CatchUp tasks={tasks} />
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {rows.map(({ href, text }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-14 items-center text-lg underline-offset-4 hover:underline">
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
