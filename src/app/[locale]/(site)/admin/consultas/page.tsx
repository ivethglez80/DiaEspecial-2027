import { InquiryList } from "@/components/admin/inquiry-list";
import { quietButton } from "@/components/styles";
import { INQUIRIES_PER_PAGE, INQUIRY_VIEWS, inquirySearchSchema, type InquiryPage } from "@/contract/inquiries";
import { Link } from "@/i18n/navigation";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("inquiries.title");

export default async function InquiriesPage({ params, searchParams }: PageProps<"/[locale]/admin/consultas">) {
  const { t } = await adminPage(params);
  const query = await searchParams;
  const { view, page: asked } = inquirySearchSchema.parse({ view: query.ver, page: query.pagina });
  const { inquiries, total, page } = await apiGet<InquiryPage>(`/admin/inquiries?view=${view}&page=${asked}`);
  const pages = Math.ceil(total / INQUIRIES_PER_PAGE);
  const to = (target: number) => ({ pathname: "/admin/consultas", query: { ver: view, pagina: target } });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("inquiries.title")}</h1>
      <nav aria-label={t("inquiries.title")} className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {INQUIRY_VIEWS.map((key) => (
            <li key={key}>
              <Link
                href={{ pathname: "/admin/consultas", query: { ver: key } }}
                aria-current={key === view ? "page" : undefined}
                className={`${quietButton} aria-[current]:border-accent aria-[current]:bg-surface`}
              >
                {t(`inquiries.view.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {view === "spam" && <p className="mt-6 max-w-prose text-muted">{t("inquiries.spamHint")}</p>}
      {total === 0 ? <p className="mt-6 text-muted">{t("inquiries.empty")}</p> : <InquiryList inquiries={inquiries} />}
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
