import { OrderList } from "@/components/admin/order-list";
import type { AdminOrder } from "@/contract/order";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("orders.title");

export default async function OrdersPage({ params }: PageProps<"/[locale]/admin/pedidos">) {
  const { t } = await adminPage(params);
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("orders.title")}</h1>
      <OrderList orders={await apiGet<AdminOrder[]>("/admin/orders")} />
    </main>
  );
}
