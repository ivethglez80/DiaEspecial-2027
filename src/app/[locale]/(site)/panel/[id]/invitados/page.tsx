import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GuestPanel } from "@/components/guests/guest-panel";
import { InvitationHeader } from "@/components/invitation-header";
import { draftFeature, type Draft } from "@/contract/draft";
import type { GuestList } from "@/contract/guests";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/invitados">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Guests" });
  return { title: t("title"), robots: { index: false } };
}

export default async function GuestsPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client");
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, list] = await Promise.all([apiGet<Draft>(path), apiGet<GuestList>(`${path}/guests`)]);
  const t = await getTranslations({ locale, namespace: "Guests" });
  // El mensaje para los invitados va en el idioma de la invitación.
  const tShare = await getTranslations({ locale: draft.locale, namespace: "Guests" });
  const { publication } = draft;
  const isPersonalized = draft.guestMode === "personalized";
  const rsvp = draftFeature(draft, "rsvp");
  const notice = !(rsvp.included && rsvp.enabled) ? "off" : !publication?.isPublished ? "unpublished" : null;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      <p className="mt-8 max-w-prose">{t(isPersonalized ? "personalized" : "general")}</p>
      {notice && (
        <p className="mt-4 max-w-prose rounded-lg bg-liner px-4 py-3">
          {t(notice)}{" "}
          <Link href={`/panel/${draft.id}`} className="font-medium underline underline-offset-4">
            {t("goPublish")}
          </Link>
        </p>
      )}
      <GuestPanel
        {...list}
        invitationId={draft.id}
        isPersonalized={isPersonalized}
        hasTables={"seating" in draft.plan.features}
        canTranslate={"translation" in draft.plan.features}
        linkPath={publication && `/${draft.locale}/i/${publication.slug}/`}
        shareText={tShare("share", {
          group: "{group}",
          link: "{link}",
          hosts: draft.hosts?.map(({ name }) => name).join(" & ") ?? "",
        })}
      />
    </main>
  );
}
