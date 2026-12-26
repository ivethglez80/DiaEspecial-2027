import type { Metadata } from "next";
import { cache } from "react";
import type { InvitationCopy } from "@/contract/clients";
import type { FeatureKey } from "@/contract/invitation";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { InvitationView } from "@/invitations/invitation-view";
import { apiGet, requireUser } from "@/lib/server-api";
import { CopyFrame } from "./copy-frame";

type Props = PageProps<"/[locale]/admin/invitaciones/[id]/copia">;

/** Lo que tapa la página o cambia con el tiempo no va en una copia. */
const LEFT_OUT: FeatureKey[] = ["envelope", "music", "countdown", "calendar", "rsvp", "guestPhotos"];

const getCopy = cache((id: string) => apiGet<InvitationCopy>(`/admin/invitations/${encodeURIComponent(id)}/copy`));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  await requireUser(locale as Locale, "superadmin");
  const { invitation } = await getCopy(id);
  // El navegador propone este nombre para el PDF.
  return { title: { absolute: invitation.hosts.map(({ name }) => name).join(" & ") }, robots: { index: false } };
}

/** La invitación completa y abierta, para guardarla en un PDF. */
export default async function InvitationCopyPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "superadmin");
  const { invitation, extras } = await getCopy(id);
  // Los textos fijos van en el idioma de la pareja.
  if (invitation.locale !== locale)
    redirect({ href: `/admin/invitaciones/${id}/copia`, locale: invitation.locale });

  const features = { ...invitation.features };
  for (const key of LEFT_OUT) delete features[key];
  return (
    <CopyFrame>
      <InvitationView
        invitation={{ ...invitation, features }}
        extras={{ ...extras, locales: [invitation.locale], slug: null, isCopy: true }}
      />
    </CopyFrame>
  );
}
