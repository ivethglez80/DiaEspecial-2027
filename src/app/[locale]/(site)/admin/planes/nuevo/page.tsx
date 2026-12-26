import { PlanForm } from "@/components/admin/plan-form";
import type { Settings } from "@/contract/catalog";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("plans.new");

export default async function NewPlanPage({ params }: PageProps<"/[locale]/admin/planes/nuevo">) {
  const { t } = await adminPage(params);
  const settings = await apiGet<Settings>("/admin/settings");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("plans.new")}</h1>
      <PlanForm discount={settings.transferDiscountPercent} />
    </main>
  );
}
