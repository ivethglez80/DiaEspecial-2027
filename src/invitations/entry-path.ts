export const ENTRY_CODE_PARAM = "c";

/** Lo que guarda el QR: abre la lista de la entrada en ese grupo. */
export const entryPath = (locale: string, token: string) =>
  `/${locale}/ingreso?${ENTRY_CODE_PARAM}=${encodeURIComponent(token)}`;
