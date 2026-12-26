import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ConfirmEmail } from "@/components/auth/confirm-email";
import { primaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/confirmar">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Auth.confirm" });
  return { title: t("title"), robots: { index: false } };
}

/** Se llega desde el link del email, a veces en un dispositivo sin sesión. */
export default async function ConfirmPage({ params, searchParams }: Props) {
  const locale = (await params).locale as Locale;
  const [{ error }, user, t] = await Promise.all([
    searchParams,
    getUser(),
    getTranslations({ locale, namespace: "Auth.confirm" }),
  ]);
  const isDone = user ? user.emailVerified : !error;

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">
        {t(isDone ? "doneTitle" : "expiredTitle")}
      </h1>
      {isDone ? (
        <>
          <p className="mt-3 text-muted">{t("done")}</p>
          <Link href="/panel" className={`${primaryButton} mt-8`}>
            {t("continue")}
          </Link>
        </>
      ) : user ? (
        <ConfirmEmail email={user.email} className="mt-8" />
      ) : (
        <>
          <p className="mt-3 text-muted">{t("expired")}</p>
          <Link href="/ingresar" className={`${primaryButton} mt-8`}>
            {t("signIn")}
          </Link>
        </>
      )}
    </main>
  );
}
