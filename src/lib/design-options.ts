import "server-only";
import type { Catalog } from "@/contract/catalog";
import type { Draft } from "@/contract/draft";
import type { Locale } from "@/i18n/routing";
import { templateOption } from "@/invitations/catalog";
import { findManifest } from "@/invitations/templates";
import { apiGet } from "./server-api";

/** Lo que se puede elegir hoy, más lo que la invitación ya tenía elegido. */
export async function getDesignOptions(locale: Locale, draft?: Draft) {
  const catalog = await apiGet<Catalog>("/catalog");
  const plans =
    // Con un pago hecho o en revisión, el plan solo se cambia pagando otro.
    draft && draft.payment !== "unpaid"
      ? [draft.plan]
      : draft && !catalog.plans.some(({ id }) => id === draft.plan.id)
      ? [draft.plan, ...catalog.plans]
      : catalog.plans;
  const keys = new Set(draft ? [...catalog.templates, draft.template] : catalog.templates);
  const templates = [...keys]
    .map(findManifest)
    .filter((manifest) => manifest !== undefined)
    .map((manifest) => templateOption(manifest, locale));
  return { plans, templates, discount: catalog.transferDiscountPercent };
}
