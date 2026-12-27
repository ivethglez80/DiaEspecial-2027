import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import type { Catalog } from "@/contract/catalog";
import { apiGet } from "./server-api";

/** Lo público. Con el back caído, las páginas se ven igual, sin estos datos. */
export const getCatalog = cache(async () => {
  // Se pide en cada visita, no al compilar.
  await connection();
  return apiGet<Catalog>("/catalog").catch((error: unknown) => {
    console.error(error);
    return null;
  });
});
