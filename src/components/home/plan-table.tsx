import { useFormatter, useLocale, useTranslations } from "next-intl";
import { localize, transferPrice, type Plan } from "@/contract/catalog";
import { FEATURE_KEYS } from "@/contract/invitation";
import { Link } from "@/i18n/navigation";
import { formatPesos } from "@/lib/money";
import { primaryButton, quietButton } from "../styles";

export function PlanTable({ plans, discount }: { plans: Plan[]; discount: number }) {
  const t = useTranslations("Home.plans");
  const tPlans = useTranslations("Admin.plans");
  const tFeature = useTranslations("Demo.feature");
  const tEditor = useTranslations("Editor");
  const format = useFormatter();
  const locale = useLocale();

  return (
    <ul className="mt-10 grid items-start gap-6 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
      {plans.map((plan) => {
        const name = localize(plan.name, locale);
        return (
          <li
            key={plan.id}
            className={`rounded-2xl border p-6 ${plan.isFeatured ? "border-liner bg-liner" : "border-border"}`}
          >
            <h3 className="text-2xl font-semibold wrap-anywhere">{name}</h3>
            <p className="mt-1 md:min-h-18">{localize(plan.description, locale)}</p>
            <p className="mt-6 text-4xl font-semibold tabular-nums">
              {formatPesos(format, plan.priceCents)}
            </p>
            {discount > 0 && (
              <p className="mt-1 text-sm">
                {tPlans("byTransfer", {
                  price: formatPesos(format, transferPrice(plan.priceCents, discount)),
                })}
              </p>
            )}
            <Link
              href={{ pathname: "/panel/nueva", query: { plan: plan.id } }}
              className={`mt-6 w-full ${plan.isFeatured ? primaryButton : quietButton}`}
            >
              {t("choose", { plan: name })}
            </Link>
            <ul className="mt-6 space-y-2">
              {FEATURE_KEYS.filter((key) => key in plan.features).map((key) => (
                <li key={key} className="flex gap-2.5">
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1.5 size-3.5 shrink-0 fill-none stroke-current stroke-2">
                    <path d="m2 9 4 4 8-10" />
                  </svg>
                  {key === "gallery"
                    ? t("photos", { count: plan.features.gallery?.photos ?? 0 })
                    : key === "rsvp"
                      ? t("questions", { count: plan.features.rsvp?.questions ?? 0 })
                      : key === "guestPhotos"
                        ? t("guestPhotos", { days: plan.features.guestPhotos?.days ?? 0 })
                        : tFeature(key)}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm">{tEditor("days", { days: plan.validityDays })}</p>
          </li>
        );
      })}
    </ul>
  );
}
