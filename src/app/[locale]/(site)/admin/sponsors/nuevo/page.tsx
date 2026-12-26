import { SponsorForm } from "@/components/admin/sponsor-form";
import { adminMetadata, adminPage } from "@/lib/admin-page";

export const generateMetadata = adminMetadata("sponsors.new");

export default async function NewSponsorPage({ params }: PageProps<"/[locale]/admin/sponsors/nuevo">) {
  const { t } = await adminPage(params);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("sponsors.new")}</h1>
      <SponsorForm />
    </main>
  );
}
