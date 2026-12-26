"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { localize, transferPrice, type Plan } from "@/contract/catalog";
import { Link } from "@/i18n/navigation";
import { formatPesos } from "@/lib/money";
import { Badge, MoveButtons, moveItem, SaveErrorMessage, useSave } from "../ui";

export function PlanList({ plans, discount }: { plans: Plan[]; discount: number }) {
  const t = useTranslations("Admin");
  const format = useFormatter();
  const locale = useLocale();
  const { save, isSaving, error } = useSave();

  if (plans.length === 0) return <p className="text-muted">{t("plans.empty")}</p>;

  return (
    <>
      <SaveErrorMessage error={error} />
      <ul className="divide-y divide-border border-y border-border">
        {plans.map((plan, index) => {
          const name = localize(plan.name, locale);
          return (
            <li key={plan.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
              <div className="min-w-0 flex-1 basis-60">
                <p className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/planes/${plan.id}`} className="text-lg font-semibold wrap-anywhere underline-offset-4 hover:underline">
                    {name}
                  </Link>
                  {plan.isFeatured && <Badge>{t("plans.featured")}</Badge>}
                  {!plan.isActive && <Badge quiet>{t("hidden")}</Badge>}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {t("plans.summary", {
                    days: plan.validityDays,
                    features: Object.keys(plan.features).length,
                    emails: plan.emails.length,
                  })}
                </p>
              </div>
              <div className="tabular-nums">
                <p className="font-semibold">{formatPesos(format, plan.priceCents)}</p>
                {discount > 0 && (
                  <p className="text-sm text-muted">
                    {t("plans.byTransfer", {
                      price: formatPesos(format, transferPrice(plan.priceCents, discount)),
                    })}
                  </p>
                )}
              </div>
              <MoveButtons
                name={name}
                index={index}
                count={plans.length}
                disabled={isSaving}
                onMove={(to) =>
                  save("PUT", "/admin/plans/order", {
                    ids: moveItem(plans, index, to).map(({ id }) => id),
                  })
                }
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}
