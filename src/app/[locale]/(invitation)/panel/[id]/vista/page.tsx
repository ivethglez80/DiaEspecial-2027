import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { draftToInvitation, type Draft } from "@/contract/draft";
import type { Locale } from "@/i18n/routing";
import { demoInvitation } from "@/invitations/demo";
import { DEMO_PARAMS } from "@/invitations/demo-path";
import { InvitationView } from "@/invitations/invitation-view";
import { PreviewBridge } from "@/invitations/preview-bridge";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/vista">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("preview"), robots: { index: false } };
}

export default async function PreviewPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client");
  const draft = await apiGet<Draft>(`/invitations/${encodeURIComponent(id)}`);
  const sample = demoInvitation(locale, { [DEMO_PARAMS.template]: draft.template });
  if (!sample) notFound();
  const t = await getTranslations({ locale, namespace: "Editor" });

  const mark = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="200"><text x="130" y="100" transform="rotate(-28 130 100)" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#808080" fill-opacity=".28">${t("watermark")}</text></svg>`;

  return (
    <>
      <PreviewBridge />
      <InvitationView key={draft.template} invitation={draftToInvitation(draft, sample)} />
      {draft.payment !== "paid" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50"
          style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(mark)}")` }}
        />
      )}
    </>
  );
}
