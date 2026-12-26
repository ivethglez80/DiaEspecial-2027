import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConfirmEmail } from "@/components/auth/confirm-email";
import { CheckoutPanel } from "@/components/checkout/checkout-panel";
import { DraftStatus } from "@/components/checkout/draft-status";
import { localize } from "@/contract/catalog";
import type { Draft } from "@/contract/draft";
import type { Checkout } from "@/contract/order";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/pagar">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Checkout" });
  return { title: t("title"), robots: { index: false } };
}

export default async function CheckoutPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  const user = await requireUser(locale, "client");
  const t = await getTranslations({ locale, namespace: "Checkout" });
  const { draft, checkout } = await apiGet<{ draft: Draft; checkout: Checkout }>(
    `/invitations/${encodeURIComponent(id)}/checkout`,
  );
  const isPaid = draft.payment === "paid";

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <div className="max-w-2xl">
        <Link href={`/panel/${draft.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
          {t("back")}
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          {t(isPaid ? "paidTitle" : "title")}
        </h1>
        <p className="mt-3">
          {t("planOf", {
            plan: localize(draft.plan.name, locale),
            name: draft.hosts?.map(({ name }) => name).join(" & ") ?? t("noNames"),
          })}
        </p>
        {isPaid ? (
          <p className="mt-1 text-muted">{t("paidHint")}</p>
        ) : (
          draft.payment === "unpaid" && <DraftStatus draft={draft} showLink={false} />
        )}
        <div className="mt-8">
          {user.mustConfirmEmail && !checkout.order ? (
            <ConfirmEmail email={user.email} />
          ) : (
            // `key`: al cambiar el pedido, arranca de cero.
            <CheckoutPanel
              key={`${checkout.order?.id}-${checkout.order?.status}`}
              invitationId={draft.id}
              checkout={checkout}
              isUpgrade={isPaid}
            />
          )}
        </div>
      </div>
    </main>
  );
}
