import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { PublishedInvitation, publishedMetadata } from "../published";

type Props = PageProps<"/[locale]/i/[slug]/[token]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug, token } = await params;
  return publishedMetadata(locale as Locale, slug, token);
}

/** El link propio de un grupo: ya sabe quiénes son y cuántos lugares tienen. */
export default async function GroupInvitationPage({ params }: Props) {
  const { locale, slug, token } = await params;
  return <PublishedInvitation locale={locale as Locale} slug={slug} token={token} />;
}
