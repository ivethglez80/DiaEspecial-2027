import { SponsorList } from "@/components/admin/sponsor-list";
import { primaryButton } from "@/components/admin/styles";
import type { Catalog, Sponsor } from "@/contract/catalog";
import { Link } from "@/i18n/navigation";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("sponsors.title");

export default async function SponsorsPage({ params }: PageProps<"/[locale]/admin/sponsors">) {
  const { t } = await adminPage(params);
  const [sponsors, catalog] = await Promise.all([
    apiGet<Sponsor[]>("/admin/sponsors"),
    apiGet<Catalog>("/catalog"),
  ]);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{t("sponsors.title")}</h1>
        <Link href="/admin/sponsors/nuevo" className={primaryButton}>
          {t("sponsors.new")}
        </Link>
      </div>
      <SponsorList sponsors={sponsors} visible={catalog.sponsors.map(({ id }) => id)} />
    </main>
  );
}
