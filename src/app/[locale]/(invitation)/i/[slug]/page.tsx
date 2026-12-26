import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { cache } from "react";
import { getFeature, type Invitation } from "@/contract/invitation";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { InvitationView } from "@/invitations/invitation-view";
import { apiGet } from "@/lib/server-api";

type Props = PageProps<"/[locale]/i/[slug]">;

/** La invitación publicada, siempre en el idioma que eligió la pareja. */
const getPublished = cache(async (locale: Locale, slug: string) => {
  const invitation = await apiGet<Invitation>(`/public/invitations/${encodeURIComponent(slug)}`);
  if (invitation.locale !== locale)
    redirect({ href: `/i/${slug}`, locale: invitation.locale });
  return invitation;
});

// Lo que muestra WhatsApp al compartir el link.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, ...rest } = await params;
  const locale = rest.locale as Locale;
  const invitation = await getPublished(locale, slug);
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

export default async function PublishedInvitationPage({ params }: Props) {
  const { slug, locale } = await params;
  return <InvitationView invitation={await getPublished(locale as Locale, slug)} />;
}
