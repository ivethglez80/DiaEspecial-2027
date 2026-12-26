import { getTranslations } from "next-intl/server";
import { draftFeature, type Draft } from "@/contract/draft";
import type { FeatureKey } from "@/contract/invitation";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

/** Avisa si los invitados no lo van a ver: no está en el plan o está apagado. */
export async function FeatureNotice({ draft, feature, locale }: { draft: Draft; feature: FeatureKey; locale: Locale }) {
  const { included, enabled } = draftFeature(draft, feature);
  if (included && enabled) return null;
  const t = await getTranslations({ locale, namespace: "Extras" });
  const tFeature = await getTranslations({ locale, namespace: "Demo.feature" });
  return (
    <p className="mt-6 max-w-prose rounded-lg bg-liner px-4 py-3">
      {t(included ? "off" : "notIncluded", { feature: tFeature(feature) })}{" "}
      <Link
        href={!included && draft.payment === "paid" ? `/panel/${draft.id}/pagar` : `/panel/${draft.id}`}
        className="font-medium underline underline-offset-4"
      >
        {t(included ? "goSections" : "seePlans")}
      </Link>
    </p>
  );
}
