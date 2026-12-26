import { SponsorForm } from "@/components/admin/sponsor-form";
import { DeleteButton } from "@/components/ui";
import type { Sponsor } from "@/contract/catalog";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("sponsors.edit");

export default async function EditSponsorPage({ params }: PageProps<"/[locale]/admin/sponsors/[id]">) {
  const { t } = await adminPage(params);
  const path = `/admin/sponsors/${encodeURIComponent((await params).id)}`;
  const sponsor = await apiGet<Sponsor>(path);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <div className="flex max-w-xl flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">{sponsor.name}</h1>
        <DeleteButton name={sponsor.name} path={path} text={t("deleteText")} after="/admin/sponsors" />
      </div>
      <SponsorForm sponsor={sponsor} />
    </main>
  );
}
