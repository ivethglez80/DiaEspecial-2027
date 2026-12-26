import { ClientList } from "@/components/admin/client-list";
import { quietButton } from "@/components/styles";
import { TextField } from "@/components/text-field";
import { CLIENTS_PER_PAGE, clientSearchSchema, type ClientPage } from "@/contract/clients";
import { Link } from "@/i18n/navigation";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("clientList.title");

export default async function ClientsPage({ params, searchParams }: PageProps<"/[locale]/admin/clientes">) {
  const { t } = await adminPage(params);
  const query = await searchParams;
  const { q, page: asked, expired } = clientSearchSchema.parse({ q: query.q, page: query.pagina, expired: query.vencidas });
  const { clients, total, page } = await apiGet<ClientPage>(
    `/admin/clients?${new URLSearchParams({ q, page: String(asked), ...(expired && { expired }) })}`,
  );
  const pages = Math.ceil(total / CLIENTS_PER_PAGE);
  const to = (target: number) => ({
    pathname: "/admin/clientes",
    query: { ...(q && { q }), ...(expired && { vencidas: expired }), ...(target > 1 && { pagina: target }) },
  });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("clientList.title")}</h1>
      <form role="search" className="mt-8 flex max-w-xl items-end gap-3">
        <div className="min-w-0 flex-1">
          <TextField key={q} name="q" type="search" label={t("clientList.search")} defaultValue={q} maxLength={100} />
        </div>
        {expired && <input type="hidden" name="vencidas" value={expired} />}
        <button type="submit" className={quietButton}>
          {t("clientList.searchButton")}
        </button>
      </form>
      {expired && <p className="mt-6 font-medium">{t("clientList.onlyExpired")}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-x-4 text-muted">
        <p>{total === 0 ? t(q ? "clientList.noResults" : expired ? "clientList.nothingToDelete" : "clientList.empty") : t("clientList.found", { count: total })}</p>
        {(q || expired) && (
          <Link href="/admin/clientes" className="inline-flex min-h-11 items-center underline underline-offset-4">
            {t("clientList.showAll")}
          </Link>
        )}
      </div>
      {clients.length > 0 && <ClientList clients={clients} />}
      {pages > 1 && (
        <nav aria-label={t("clientList.pages")} className="mt-8 flex flex-wrap items-center gap-4">
          {page > 1 && (
            <Link href={to(page - 1)} className={quietButton}>
              {t("clientList.previous")}
            </Link>
          )}
          <p className="text-muted">{t("clientList.pageOf", { page, pages })}</p>
          {page < pages && (
            <Link href={to(page + 1)} className={quietButton}>
              {t("clientList.next")}
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
