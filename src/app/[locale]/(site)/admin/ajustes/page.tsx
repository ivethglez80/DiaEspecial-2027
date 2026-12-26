import { SettingsForm } from "@/components/admin/settings-form";
import type { Settings } from "@/contract/catalog";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("settings.title");

export default async function SettingsPage({ params }: PageProps<"/[locale]/admin/ajustes">) {
  const { t } = await adminPage(params);
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("settings.title")}</h1>
      <SettingsForm {...(await apiGet<Settings>("/admin/settings"))} />
    </main>
  );
}
