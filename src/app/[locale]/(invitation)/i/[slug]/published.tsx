import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { cache } from "react";
import type { PublicInvitation } from "@/contract/guests";
import { getFeature } from "@/contract/invitation";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { InvitationView } from "@/invitations/invitation-view";
import { apiGet } from "@/lib/server-api";

// Lo comparten el link general y el de cada grupo.

/** La invitación publicada. En un idioma que la pareja no ofrece, va al original. */
const getPublished = cache(async (locale: Locale, slug: string, token?: string) => {
  const path = `/public/invitations/${encodeURIComponent(slug)}`;
  const published = await apiGet<PublicInvitation>(
    `${token ? `${path}/replies/${encodeURIComponent(token)}` : path}?locale=${locale}`,
  );
  const { invitation } = published;
  if (invitation.locale !== locale)
    redirect({ href: `/i/${slug}${token ? `/${token}` : ""}`, locale: invitation.locale });
  return published;
});

/** Lo que muestra WhatsApp al compartir el link. */
export async function publishedMetadata(locale: Locale, slug: string, token?: string): Promise<Metadata> {
  const { invitation } = await getPublished(locale, slug, token);
  const t = await getTranslations({ locale, namespace: "Publish" });
  const format = await getFormatter({ locale });
  const title = invitation.hosts.map(({ name }) => name).join(" & ");
  const description = t("shareText", {
    date: format.dateTime(new Date(invitation.eventAt), {
      dateStyle: "long",
      timeZone: invitation.timezone,
    }),
  });
  const photo = getFeature(invitation, "gallery")?.photos[0];
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      images: photo && [{ url: photo.url, width: photo.width, height: photo.height }],
    },
    // Es para los invitados, no para los buscadores.
    robots: { index: false },
  };
}

export async function PublishedInvitation({ locale, slug, token }: { locale: Locale; slug: string; token?: string }) {
  const { invitation, rsvp, album, extras } = await getPublished(locale, slug, token);
  return (
    <InvitationView
      invitation={invitation}
      rsvp={rsvp ? { ...rsvp, slug, token } : undefined}
      album={album ? { ...album, slug, token } : undefined}
      extras={{ ...extras, slug, token }}
    />
  );
}
