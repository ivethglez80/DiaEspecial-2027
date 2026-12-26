import type { useFormatter } from "next-intl";

/** Pesos argentinos sin centavos: $75.000. */
export const formatPesos = (
  format: Pick<ReturnType<typeof useFormatter>, "number">,
  cents: number,
) => `$${format.number(cents / 100, {
    maximumFractionDigits: 0,
    // Sin esto, el español escribe $4500 al lado de $40.500.
    useGrouping: "always",
  })}`;
