"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
};
const now = () => Math.floor(Date.now() / 1000);

const units = ["days", "hours", "minutes", "seconds"] as const;

export function CountdownClock({ eventAt }: { eventAt: string }) {
  const t = useTranslations("Invitation.countdown");
  // En el servidor no se sabe la hora del visitante: se completa al cargar.
  const current = useSyncExternalStore(subscribe, now, () => null);
  const left =
    current === null ? null : Math.floor(Date.parse(eventAt) / 1000) - current;

  if (left !== null && left <= 0) {
    return <p className="inv-title mt-4">{t("arrived")}</p>;
  }

  const values = left === null
    ? null
    : {
        days: Math.floor(left / 86400),
        hours: Math.floor(left / 3600) % 24,
        minutes: Math.floor(left / 60) % 60,
        seconds: left % 60,
      };

  return (
    <dl className="mt-6 grid grid-cols-4 gap-2 text-center" role="timer">
      {units.map((unit) => (
        <div key={unit} className="flex flex-col-reverse">
          <dt className="text-base">{t(unit, { count: values?.[unit] ?? 0 })}</dt>
          <dd className="text-4xl leading-tight tabular-nums">
            {values ? values[unit] : "–"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
