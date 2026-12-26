"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import type { Door } from "@/contract/event";
import { apiSend } from "@/lib/api-client";
import { readStored, store } from "@/lib/browser-store";
import { quietButton } from "../styles";
import { Checkbox } from "../ui";

const KEY = "door";
const normalize = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
type State = "loading" | "noKey" | "expired" | "failed" | "ready";

/**
 * Lista de la entrada. Al abrir el link secreto, este celular queda habilitado;
 * después, leer un QR con la cámara abre esta misma página con ese grupo.
 */
export function DoorList({ code }: { code?: string }) {
  const t = useTranslations("Door");
  const [state, setState] = useState<State>("loading");
  const [key, setKey] = useState("");
  const [door, setDoor] = useState<Door | null>(null);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [hasError, setHasError] = useState(false);

  const load = useCallback(async () => {
    const fromLink = location.hash.slice(1);
    if (fromLink) {
      store(KEY, fromLink);
      // Que no quede a la vista ni en el historial.
      history.replaceState(null, "", location.pathname + location.search);
    }
    const current = fromLink || readStored(KEY);
    if (!current) return setState("noKey");
    setKey(current);
    const query = code ? `?code=${encodeURIComponent(code)}` : "";
    const result = await apiSend("GET", `/public/door/${encodeURIComponent(current)}${query}`);
    if (result.ok) {
      setDoor(result.data as Door);
      setState("ready");
    } else if (result.error === "missing") {
      setState("expired");
    } else {
      setState((before) => (before === "ready" ? before : "failed"));
    }
  }, [code]);

  useEffect(() => {
    // Puede haber más de una persona recibiendo: al volver, se pone al día.
    const refresh = () => {
      if (document.visibilityState === "visible") void load();
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [load]);

  if (state !== "ready" || !door) {
    return (
      <div className="mt-4 space-y-5">
        <p role="status">{t(state === "ready" ? "loading" : state)}</p>
        {state === "failed" && (
          <button type="button" onClick={load} className={quietButton}>
            {t("retry")}
          </button>
        )}
      </div>
    );
  }

  async function mark(personId: string, hasArrived: boolean) {
    setHasError(false);
    const update = (value: boolean) =>
      setDoor((current) =>
        current && {
          ...current,
          groups: current.groups.map((group) => ({
            ...group,
            people: group.people.map((person) =>
              person.id === personId ? { ...person, hasArrived: value } : person,
            ),
          })),
        },
      );
    update(hasArrived);
    const result = await apiSend("PUT", `/public/door/${encodeURIComponent(key)}/people/${personId}`, { hasArrived });
    if (!result.ok) {
      update(!hasArrived);
      setHasError(true);
    }
  }

  const people = door.groups.flatMap((group) => group.people);
  const arrived = people.filter(({ hasArrived }) => hasArrived).length;
  const expected = people.filter(({ isExpected }) => isExpected).length;
  const selected = showAll ? undefined : door.groups.find(({ id }) => id === door.selected);
  const wanted = normalize(search.trim());
  const shown = selected
    ? [selected]
    : door.groups.filter(({ name, people: members }) =>
        [name, ...members.map((person) => person.name)].some((value) => normalize(value).includes(wanted)),
      );

  return (
    <>
      <p className="mt-1 text-lg wrap-anywhere">{door.hosts}</p>
      <p role="status" className="mt-4 text-2xl font-semibold">
        {t("count", { arrived, expected })}
      </p>
      {hasError && (
        <p role="alert" className="mt-4 rounded-lg border border-danger px-3 py-2.5 text-danger">
          {t("markFailed")}
        </p>
      )}
      {code && !door.selected && (
        <p role="alert" className="mt-4 rounded-lg border border-danger px-3 py-2.5 text-danger">
          {t("unknownCode")}
        </p>
      )}
      {!selected && (
        <>
          <p className="mt-4 text-muted">{t("howTo")}</p>
          <label className="mt-6 block text-sm font-medium">
            {t("search")}
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="mt-1.5 h-12 w-full rounded-lg border border-border bg-background px-3 text-base"
            />
          </label>
        </>
      )}
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {shown.map((group) => (
          <li key={group.id} className="py-4">
            <h2 className={`font-semibold wrap-anywhere ${selected ? "text-2xl" : "text-lg"}`}>{group.name}</h2>
            {group.people.map((person) => (
              <Checkbox
                key={person.id}
                label={<span className={selected ? "text-xl" : undefined}>{person.name}</span>}
                hint={person.isExpected ? undefined : t("notExpected")}
                checked={person.hasArrived}
                onChange={(event) => mark(person.id, event.target.checked)}
              />
            ))}
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="mt-6 text-muted">{t(door.groups.length ? "noMatch" : "empty")}</p>}
      {selected && (
        <button type="button" onClick={() => setShowAll(true)} className={`mt-6 ${quietButton}`}>
          {t("showAll")}
        </button>
      )}
    </>
  );
}
