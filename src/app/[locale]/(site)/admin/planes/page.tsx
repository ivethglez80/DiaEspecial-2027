import { DiscountForm } from "@/components/admin/discount-form";
import { PlanList } from "@/components/admin/plan-list";
import { primaryButton } from "@/components/styles";
import type { Plan, Settings } from "@/contract/catalog";
import { Link } from "@/i18n/navigation";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("plans.title");

export default async function PlansPage({ params }: PageProps<"/[locale]/admin/planes">) {
  const { t } = await adminPage(params);
  const [plans, settings] = await Promise.all([
    apiGet<Plan[]>("/admin/plans"),
    apiGet<Settings>("/admin/settings"),
  ]);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{t("plans.title")}</h1>
        <Link href="/admin/planes/nuevo" className={primaryButton}>
          {t("plans.new")}
        </Link>
      </div>
      <PlanList plans={plans} discount={settings.transferDiscountPercent} />
      <DiscountForm transferDiscountPercent={settings.transferDiscountPercent} />
    </main>
  );
}
