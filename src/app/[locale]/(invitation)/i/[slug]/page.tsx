import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import { PublishedInvitation, publishedMetadata } from "./published";

type Props = PageProps<"/[locale]/i/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  return publishedMetadata(locale as Locale, slug);
}

export default async function PublishedInvitationPage({ params }: Props) {
  const { locale, slug } = await params;
  return <PublishedInvitation locale={locale as Locale} slug={slug} />;
}
