import type { Template, TemplateManifest } from "../types";
import { manifest as minimal } from "./minimal/manifest";
import { manifest as nikole } from "./nikole/manifest";

/**
 * Catálogo de modelos. Para sumar uno: crear su carpeta con `manifest.ts` e
 * `index.tsx`, y agregarlo en estas dos listas.
 */
export const manifests: [TemplateManifest, ...TemplateManifest[]] = [
  nikole,
  minimal,
];

const loaders: Record<string, () => Promise<{ template: Template }>> = {
  nikole: () => import("./nikole"),
  minimal: () => import("./minimal"),
};

export const findManifest = (key: string) =>
  manifests.find((manifest) => manifest.key === key);

export function getManifest(key: string): TemplateManifest {
  const manifest = findManifest(key);
  if (!manifest) throw new Error(`No existe el modelo "${key}"`);
  return manifest;
}

export async function loadTemplate(key: string): Promise<Template> {
  const load = loaders[key];
  if (!load) throw new Error(`Falta cargar el modelo "${key}"`);
  return (await load()).template;
}
