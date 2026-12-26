import type { FeatureKey, InvitationLocale } from "@/contract/invitation";

/** Los nombres de los parámetros de la vista previa, en un solo lugar. */
export const DEMO_PARAMS = {
  template: "modelo",
  palette: "colores",
  without: "sin",
} as const;

export type DemoOptions = {
  template: string;
  palette: string;
  /** Funcionalidades apagadas. */
  without: FeatureKey[];
};

export function demoPath(
  locale: InvitationLocale,
  { template, palette, without }: DemoOptions,
) {
  const query = new URLSearchParams({
    [DEMO_PARAMS.template]: template,
    [DEMO_PARAMS.palette]: palette,
  });
  if (without.length) query.set(DEMO_PARAMS.without, without.join("."));
  return `/${locale}/demo/vista?${query}`;
}
