import { DeleteButton } from "@/components/ui";
import { PlanForm } from "@/components/admin/plan-form";
import { localize, type Plan, type Settings } from "@/contract/catalog";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("plans.edit");

export default async function EditPlanPage({ params }: PageProps<"/[locale]/admin/planes/[id]">) {
  const { locale, t } = await adminPage(params);
  const path = `/admin/plans/${encodeURIComponent((await params).id)}`;
  const [plan, settings] = await Promise.all([
    apiGet<Plan>(path),
    apiGet<Settings>("/admin/settings"),
  ]);
  const name = localize(plan.name, locale);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <div className="flex max-w-2xl flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">{name}</h1>
        <DeleteButton name={name} path={path} text={t("deleteText")} after="/admin/planes" conflict={t("plans.inUse")} />
      </div>
      <PlanForm plan={plan} discount={settings.transferDiscountPercent} />
    </main>
  );
}
