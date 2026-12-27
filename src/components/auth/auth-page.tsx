import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { RETURN_PARAM } from "@/lib/roles";
import { AuthForm } from "./auth-form";

const legalLink = "text-foreground underline underline-offset-4 hover:text-accent";

export function AuthPage({
  mode,
  returnTo,
}: {
  mode: "signIn" | "signUp";
  returnTo?: string;
}) {
  const t = useTranslations("Auth");
  const other = mode === "signIn" ? "/registro" : "/ingresar";

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">
        {t(`${mode}.title`)}
      </h1>
      <p className="mt-3 text-muted">{t(`${mode}.intro`)}</p>
      <AuthForm mode={mode} returnTo={returnTo} />
      {mode === "signUp" && (
        <p className="mt-4 text-sm text-muted">
          {t.rich("signUp.legal", {
            terms: (chunks) => (
              <Link href="/terminos" target="_blank" className={legalLink}>
                {chunks}
              </Link>
            ),
            privacy: (chunks) => (
              <Link href="/privacidad" target="_blank" className={legalLink}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      )}
      {mode === "signIn" && (
        <p className="mt-6 text-sm">
          <Link href="/recuperar" className="underline underline-offset-4 hover:text-accent">
            {t("forgot.link")}
          </Link>
        </p>
      )}
      <p className="mt-6 text-sm text-muted">
        {t(`${mode}.question`)}{" "}
        <Link
          href={returnTo ? { pathname: other, query: { [RETURN_PARAM]: returnTo } } : other}
          className="text-foreground underline underline-offset-4 hover:text-accent"
        >
          {t(`${mode}.link`)}
        </Link>
      </p>
    </main>
  );
}
