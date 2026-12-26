import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getFeature } from "@/contract/invitation";
import { demoInvitation, sampleAlbum, sampleExtras, sampleRsvp } from "@/invitations/demo";
import { InvitationView } from "@/invitations/invitation-view";
import { PreviewBridge } from "@/invitations/preview-bridge";
import { questionPresets } from "@/invitations/question-presets";

type Props = PageProps<"/[locale]/demo/vista">;

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const invitation = demoInvitation(locale as Locale, await searchParams);
  return {
    title: invitation?.hosts.map(({ name }) => name).join(" & "),
    robots: { index: false },
  };
}

export default async function DemoInvitationPage({ params, searchParams }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const invitation = demoInvitation(locale, await searchParams);
  if (!invitation) notFound();

  const rsvp = sampleRsvp((await questionPresets(locale)).slice(0, 2), 4, getFeature(invitation, "checkIn") !== null);

  return (
    <>
      <PreviewBridge />
      {/* `key`: al cambiar de modelo, el sobre arranca cerrado otra vez. */}
      <InvitationView key={invitation.template} invitation={invitation} rsvp={rsvp} album={sampleAlbum()} extras={sampleExtras(invitation)} />
    </>
  );
}
