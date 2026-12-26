import { getFormatter } from "next-intl/server";
import type { ReactNode } from "react";
import { BarList, MonthChart } from "@/components/admin/metric-charts";
import { localize } from "@/contract/catalog";
import { METRIC_PERIODS, metricPeriod, type Metrics } from "@/contract/metrics";
import { Link } from "@/i18n/navigation";
import { findManifest } from "@/invitations/templates";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { formatPesos } from "@/lib/money";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("metrics.title");

export default async function MetricsPage({ params, searchParams }: PageProps<"/[locale]/admin/metricas">) {
  const { locale, t } = await adminPage(params);
  const days = metricPeriod.parse((await searchParams).dias);
  const metrics = await apiGet<Metrics>(`/admin/metrics?days=${days}`);
  const format = await getFormatter({ locale });
  const pesos = (cents: number) => formatPesos(format, cents);
  const { funnel, cents, previousCents, sales } = metrics;

  const steps = (["visits", "clients", "drafts", "paid"] as const).map((key, index, keys) => {
    const value = funnel[key];
    const before = index > 0 ? funnel[keys[index - 1]] : 0;
    return {
      key,
      label: t(`metrics.funnel.${key}`),
      value,
      text: format.number(value),
      // Con visitas de antes de empezar a contar, la proporción no diría nada.
      note:
        before > 0 && value <= before
          ? t("metrics.ofPrevious", { percent: format.number(value / before, { style: "percent" }) })
          : undefined,
    };
  });
  const withSales = (count: number, total: number) => `${t("metrics.sales", { count })}, ${pesos(total)}`;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("metrics.title")}</h1>

      <section className="mt-8">
        <h2 className="mb-2 text-xl font-semibold">{t("metrics.months")}</h2>
        <MonthChart
          months={metrics.months}
          caption={t("metrics.months")}
          monthLabel={t("metrics.month")}
          valueLabel={t("metrics.income")}
        />
      </section>

      <nav aria-label={t("metrics.period")} className="mt-14">
        <ul className="flex flex-wrap gap-2">
          {METRIC_PERIODS.map((period) => (
            <li key={period}>
              <Link
                href={{ pathname: "/admin/metricas", query: { dias: period } }}
                scroll={false}
                aria-current={period === days ? "true" : undefined}
                className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 hover:bg-surface aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:text-accent-foreground"
              >
                {t("metrics.lastDays", { days: period })}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-3">
        <Stat label={t("metrics.income")} value={pesos(cents)}>
          {t("metrics.previous", { price: pesos(previousCents) })}
        </Stat>
        <Stat label={t("metrics.salesLabel")} value={format.number(sales)}>
          {t("metrics.salesHint")}
        </Stat>
        <Stat label={t("metrics.average")} value={sales ? pesos(Math.round(cents / sales / 100) * 100) : "—"} />
      </dl>

      <div className="mt-14 grid gap-x-16 gap-y-14 md:grid-cols-2">
        <Block title={t("metrics.funnel.title")}>
          <BarList rows={steps} />
        </Block>
        <Block title={t("metrics.plans")} empty={metrics.plans.length === 0 && t("metrics.noSales")}>
          <BarList
            rows={metrics.plans.map((plan, index) => ({
              key: String(index),
              label: localize(plan.name, locale),
              value: plan.count,
              text: withSales(plan.count, plan.cents),
            }))}
          />
        </Block>
        <Block title={t("metrics.templates")} empty={metrics.templates.length === 0 && t("metrics.noSales")}>
          <BarList
            rows={metrics.templates.map(({ key, count }) => ({
              key,
              label: findManifest(key)?.name ?? key,
              value: count,
              text: format.number(count),
            }))}
          />
        </Block>
        <Block title={t("metrics.methods")} empty={metrics.methods.length === 0 && t("metrics.noSales")}>
          <BarList
            rows={metrics.methods.map(({ method, count, cents: total }) => ({
              key: method,
              label: t(`metrics.method.${method}`),
              value: count,
              text: withSales(count, total),
            }))}
          />
        </Block>
        <Block title={t("metrics.sponsors")} empty={metrics.sponsors.length === 0 && t("metrics.noSponsors")}>
          <BarList
            rows={metrics.sponsors.map(({ id, name, clicks }) => ({
              key: id,
              label: name,
              value: clicks,
              text: format.number(clicks),
            }))}
          />
        </Block>
      </div>
      <p className="mt-14 max-w-prose text-sm text-muted">{t("metrics.privacy")}</p>
    </main>
  );
}

function Stat({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd>
        <span className="block text-3xl font-semibold wrap-anywhere">{value}</span>
        {children && <span className="mt-1 block text-sm text-muted">{children}</span>}
      </dd>
    </div>
  );
}

function Block({ title, empty, children }: { title: string; empty?: string | false; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 text-xl font-semibold">{title}</h2>
      {empty ? <p className="text-muted">{empty}</p> : children}
    </section>
  );
}
