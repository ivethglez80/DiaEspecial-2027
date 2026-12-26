import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConfirmEmail } from "@/components/auth/confirm-email";
import { DraftStatus } from "@/components/checkout/draft-status";
import { primaryButton } from "@/components/styles";
import { localize } from "@/contract/catalog";
import { MAX_DRAFTS, missingSteps, type Draft } from "@/contract/draft";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { findManifest } from "@/invitations/templates";
import { apiGet, requireUser } from "@/lib/server-api";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/panel">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Panel",
  });
  return { title: t("title"), robots: { index: false } };
}

export default async function PanelPage({
  params,
}: PageProps<"/[locale]/panel">) {
  const locale = (await params).locale as Locale;
  const user = await requireUser(locale, "client");
  const t = await getTranslations({ locale, namespace: "Panel" });
  const drafts = await apiGet<Draft[]>("/invitations");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight text-balance wrap-anywhere">
        {t("greeting", { name: user.name })}
      </h1>
      {user.mustConfirmEmail && <ConfirmEmail email={user.email} className="mt-8" />}
      <section className="mt-10 border-t border-border pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{t("invitations")}</h2>
          {drafts.length < MAX_DRAFTS && (
            <Link href="/panel/nueva" className={primaryButton}>
              {t("new")}
            </Link>
          )}
        </div>
        {drafts.length === 0 ? (
          <p className="mt-2 max-w-prose text-muted">{t("empty")}</p>
        ) : (
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {drafts.map((draft) => {
              const missing = missingSteps(draft).length;
              return (
                <li key={draft.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
                  <div>
                    <Link
                      href={`/panel/${draft.id}`}
                      className="text-lg font-semibold wrap-anywhere underline-offset-4 hover:underline"
                    >
                      {draft.hosts?.map(({ name }) => name).join(" & ") ?? t("untitled")}
                    </Link>
                    <p className="text-sm text-muted">
                      {t("design", {
                        plan: localize(draft.plan.name, locale),
                        template: findManifest(draft.template)?.name ?? draft.template,
                      })}
                    </p>
                  </div>
                  <div className="text-sm sm:text-right">
                    <p>
                      {draft.publication?.isPublished
                        ? t("published")
                        : t("missing", { count: missing })}
                    </p>
                    <DraftStatus draft={draft} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
