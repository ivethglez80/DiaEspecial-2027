import { EmailSettings } from "@/components/admin/email-settings";
import type { AdminEmails } from "@/contract/emails";
import { adminMetadata, adminPage } from "@/lib/admin-page";
import { apiGet } from "@/lib/server-api";

export const generateMetadata = adminMetadata("emails.title");

export default async function EmailsPage({ params }: PageProps<"/[locale]/admin/emails">) {
  const { t } = await adminPage(params);
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t("emails.title")}</h1>
      <EmailSettings {...(await apiGet<AdminEmails>("/admin/emails"))} />
    </main>
  );
}
