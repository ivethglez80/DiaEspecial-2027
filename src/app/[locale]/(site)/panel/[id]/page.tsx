import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { InvitationEditor } from "@/components/editor/invitation-editor";
import { InvitationHeader } from "@/components/invitation-header";
import { DeleteButton } from "@/components/ui";
import type { Draft } from "@/contract/draft";
import type { Locale } from "@/i18n/routing";
import { getDesignOptions } from "@/lib/design-options";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("editTitle"), robots: { index: false } };
}

export default async function EditInvitationPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client");
  const t = await getTranslations({ locale, namespace: "Editor" });
  const path = `/invitations/${encodeURIComponent(id)}`;
  const draft = await apiGet<Draft>(path);
  const options = await getDesignOptions(locale, draft);
  const timezones = [...new Set([draft.timezone, ...Intl.supportedValuesOf("timeZone")])].sort();
  const name = draft.hosts?.map((host) => host.name).join(" & ") ?? t("editTitle");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader
        draft={draft}
        action={
          draft.payment === "unpaid" && (
            <DeleteButton name={name} text={t("deleteText")} path={path} after="/panel" />
          )
        }
      />
      <InvitationEditor draft={draft} options={options} timezones={timezones} />
    </main>
  );
}
