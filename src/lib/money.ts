import type { useFormatter } from "next-intl";

/** Pesos argentinos sin centavos: $75.000. */
export const formatPesos = (
  format: Pick<ReturnType<typeof useFormatter>, "number">,
  cents: number,
) => `$${format.number(cents / 100, { maximumFractionDigits: 0 })}`;
