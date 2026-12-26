import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AuthForm } from "./auth-form";

export function AuthPage({ mode }: { mode: "signIn" | "signUp" }) {
  const t = useTranslations("Auth");

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-6 py-12 sm:py-20">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">
        {t(`${mode}.title`)}
      </h1>
      <p className="mt-3 text-muted">{t(`${mode}.intro`)}</p>
      <AuthForm mode={mode} />
      <p className="mt-6 text-sm text-muted">
        {t(`${mode}.question`)}{" "}
        <Link
          href={mode === "signIn" ? "/registro" : "/ingresar"}
          className="text-foreground underline underline-offset-4 hover:text-accent"
        >
          {t(`${mode}.link`)}
        </Link>
      </p>
    </main>
  );
}
