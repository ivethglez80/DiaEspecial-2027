import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthPage } from "@/components/auth/auth-page";
import type { Locale } from "@/i18n/routing";
import { RETURN_PARAM, safeReturnPath } from "@/lib/roles";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/ingresar">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "Auth.signIn",
  });
  return { title: t("title") };
}

export default async function SignInPage({
  params,
  searchParams,
}: PageProps<"/[locale]/ingresar">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <AuthPage mode="signIn" returnTo={safeReturnPath((await searchParams)[RETURN_PARAM])} />;
}
