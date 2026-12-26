"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import type { Extras } from "@/contract/extras";
import { NAME_MAX, type PublicInvitation } from "@/contract/guests";
import { apiSend } from "@/lib/api-client";
import { participantKey, readStored, replyKey, store } from "@/lib/browser-store";
import type { ExtrasAccess } from "../types";

type Result = Awaited<ReturnType<typeof apiSend>>;
type Guest = {
  extras: Extras;
  /** Es una muestra: no envía nada. */
  isSample: boolean;
  /** Es una copia para guardar: tampoco muestra formularios. */
  isCopy: boolean;
  /** Entró por el link general de una invitación con links por grupo. */
  isOutsider: boolean;
  /** Identifica a su grupo. Vacío: todavía no sabemos quién es. */
  token: string | null;
  /** Consigue el `token`; si hace falta, pregunta el nombre. `null` si no quiso. */
  identify: () => Promise<string | null>;
  /** Llama al back como su grupo y actualiza lo que se ve. `null` si no se identificó. */
  act: (method: "POST" | "PUT" | "DELETE", path: string, body?: unknown) => Promise<Result | null>;
};
const GuestContext = createContext<Guest | null>(null);

export function useGuest() {
  const guest = useContext(GuestContext);
  if (!guest) throw new Error("Falta GuestProvider");
  return guest;
}

/** Quién está mirando la invitación. Lo comparten todas las secciones donde se participa. */
export function GuestProvider({ access, children }: { access: ExtrasAccess; children: ReactNode }) {
  const t = useTranslations("Invitation.guest");
  const locale = useLocale();
  const { slug, token: ownToken, needsGroupLink, isCopy = false } = access;
  const [token, setToken] = useState(ownToken ?? null);
  const [loaded, setLoaded] = useState<Extras | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<((token: string | null) => void) | null>(null);
  const base = `/public/invitations/${slug}`;

  const load = useCallback(
    async (as: string) => {
      const result = await apiSend("GET", `${base}/replies/${as}?locale=${locale}`);
      if (result.ok) setLoaded((result.data as PublicInvitation).extras);
      return result;
    },
    [base, locale],
  );

  /** En el link general, este celular puede haber participado o respondido antes. */
  const recall = useCallback(async () => {
    for (const key of [participantKey(slug), replyKey(slug)]) {
      const saved = readStored(key);
      if (!saved) continue;
      const result = await load(saved);
      if (result.ok) {
        setToken(saved);
        return saved;
      }
      // La pareja borró ese grupo.
      if (result.error === "missing") store(key, null);
    }
    return null;
  }, [slug, load]);

  useEffect(() => {
    if (!slug || ownToken || needsGroupLink) return;
    const start = async () => {
      await recall();
    };
    void start();
  }, [slug, ownToken, needsGroupLink, recall]);

  async function identify() {
    if (token || !slug || needsGroupLink) return token;
    // Pudo confirmar su asistencia recién, en esta misma página.
    const known = await recall();
    if (known) return known;
    setHasFailed(false);
    dialog.current?.showModal();
    return new Promise<string | null>((resolve) => {
      answer.current = resolve;
    });
  }

  async function act(...[method, path, body]: Parameters<Guest["act"]>) {
    const as = await identify();
    if (!as) return null;
    const result = await apiSend(method, `${base}/replies/${as}${path}`, body);
    // También si falló: quizás alguien se adelantó.
    await load(as);
    return result;
  }

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("participant") ?? "").trim();
    if (!name) return;
    const result = await apiSend("POST", `${base}/participants`, { name });
    if (!result.ok) return setHasFailed(true);
    const { token: created } = result.data as { token: string };
    store(participantKey(slug), created);
    setToken(created);
    answer.current?.(created);
    answer.current = null;
    dialog.current?.close();
  }

  return (
    <GuestContext
      value={{
        extras: loaded ?? access,
        isSample: !slug && !isCopy,
        isCopy,
        isOutsider: isCopy || (needsGroupLink && !ownToken),
        token,
        identify,
        act,
      }}
    >
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="participant-title"
        onClose={() => {
          answer.current?.(null);
          answer.current = null;
        }}
        className="m-auto w-[min(26rem,calc(100%-2rem))] bg-(--inv-paper) p-6 text-left text-(--inv-ink) backdrop:bg-black/50"
      >
        <form onSubmit={start} className="space-y-4">
          <h2 id="participant-title" className="inv-title">
            {t("title")}
          </h2>
          <label className="block font-semibold">
            {t("name")}
            <input name="participant" required autoComplete="name" maxLength={NAME_MAX} className="inv-field font-normal" />
          </label>
          {hasFailed && (
            <p role="alert" className="inv-error">
              {t("unexpected")}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="inv-button">
              {t("continue")}
            </button>
            <button type="button" data-variant="quiet" onClick={() => dialog.current?.close()} className="inv-button">
              {t("cancel")}
            </button>
          </div>
        </form>
      </dialog>
    </GuestContext>
  );
}
