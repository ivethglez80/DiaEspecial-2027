import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { demoInvitation } from "@/invitations/demo";
import { InvitationView } from "@/invitations/invitation-view";
import { PreviewBridge } from "@/invitations/preview-bridge";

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

  return (
    <>
      <PreviewBridge />
      {/* `key`: al cambiar de modelo, el sobre arranca cerrado otra vez. */}
      <InvitationView key={invitation.template} invitation={invitation} />
    </>
  );
}
