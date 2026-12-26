"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

const itemClass =
  "inline-flex h-10 cursor-pointer items-center rounded-lg px-3 text-sm font-medium hover:bg-surface disabled:opacity-60";

export function SessionMenu() {
  const t = useTranslations("Auth");
  const { data: session, isPending } = authClient.useSession();
  const [isLeaving, setIsLeaving] = useState(false);

  async function handleSignOut() {
    setIsLeaving(true);
    try {
      await authClient.signOut();
    } finally {
      setIsLeaving(false);
    }
  }

  // Mientras no se sabe si hay sesión, reserva el lugar sin mostrar nada.
  if (isPending) return <span aria-hidden="true" className="h-10 w-20" />;

  if (!session) {
    return (
      <Link href="/ingresar" className={itemClass}>
        {t("signIn.nav")}
      </Link>
    );
  }

  return (
    <>
      <span
        title={session.user.name}
        className="hidden max-w-40 truncate text-sm text-muted sm:inline"
      >
        {session.user.name}
      </span>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isLeaving}
        className={itemClass}
      >
        {t("signOut")}
      </button>
    </>
  );
}
