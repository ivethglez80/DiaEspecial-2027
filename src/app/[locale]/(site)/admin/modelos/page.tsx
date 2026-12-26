import { TemplateList } from "@/components/admin/template-list";
import type { TemplateState } from "@/contract/catalog";
import { templateOption } from "@/invitations/catalog";
import { demoPath } from "@/invitations/demo-path";
import { manifests } from "@/invitations/templates";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("templates.title");

export default async function TemplatesPage({ params }: PageProps<"/[locale]/admin/modelos">) {
  const { locale, t } = await adminPage(params);
  const saved = await apiGet<TemplateState[]>("/admin/templates");
  // Un modelo recién programado no está en la base: aparece último y apagado.
  const place = (key: string) => {
    const index = saved.findIndex((state) => state.key === key);
    return index === -1 ? saved.length : index;
  };
  const templates = manifests
    .toSorted((a, b) => place(a.key) - place(b.key))
    .map((manifest) => ({
      ...templateOption(manifest, locale),
      isActive: saved[place(manifest.key)]?.isActive ?? false,
      preview: demoPath(locale, {
        template: manifest.key,
        palette: manifest.palettes[0].key,
        without: [],
      }),
    }));

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("templates.title")}</h1>
        <p className="mt-3 max-w-prose text-muted">{t("templates.intro")}</p>
      </div>
      <TemplateList templates={templates} />
    </main>
  );
}
