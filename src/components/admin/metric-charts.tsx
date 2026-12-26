import { useFormatter } from "next-intl";
import type { ReactNode } from "react";
import { formatPesos } from "@/lib/money";

/** Lista con una barra por renglón. El valor siempre está escrito. */
export function BarList({
  rows,
}: {
  rows: { key: string; label: ReactNode; value: number; text: string; note?: string }[];
}) {
  const max = Math.max(...rows.map(({ value }) => value), 1);
  return (
    <ul className="space-y-4">
      {rows.map(({ key, label, value, text, note }) => (
        <li key={key}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="wrap-anywhere">{label}</span>
            <span className="font-semibold tabular-nums">{text}</span>
          </div>
          <div aria-hidden="true" className="mt-1.5 h-2.5 bg-surface">
            {value > 0 && (
              <div
                className="h-full rounded-r bg-accent forced-colors:bg-[CanvasText]"
                style={{ width: `max(4px, ${(value / max) * 100}%)` }}
              />
            )}
          </div>
          {note && <p className="mt-1 text-sm text-muted">{note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Un número redondo apenas mayor, para la línea de arriba. */
function roundUp(value: number) {
  const unit = 10 ** Math.floor(Math.log10(value));
  return ([1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((step) => step * unit >= value) ?? 10) * unit;
}

/** Ingresos por mes. Al pasar por un mes, o tocarlo, muestra su importe. */
export function MonthChart({
  months,
  caption,
  monthLabel,
  valueLabel,
}: {
  months: { month: string; cents: number }[];
  caption: string;
  monthLabel: string;
  valueLabel: string;
}) {
  const format = useFormatter();
  const max = Math.max(...months.map(({ cents }) => cents));
  const top = max > 0 ? roundUp(max / 100) * 100 : 0;
  const date = (month: string) => new Date(`${month}-15T12:00:00Z`);
  const full = (month: string) => format.dateTime(date(month), { month: "long", year: "numeric", timeZone: "UTC" });
  const line = "absolute inset-x-0 border-t border-border";

  return (
    <figure>
      <div aria-hidden="true" className="pt-5">
        <div className="relative h-52">
          {top > 0 &&
            [1, 0.5].map((part) => (
              <div key={part} className={line} style={{ bottom: `${part * 100}%` }}>
                <span className="absolute bottom-0.5 left-0 text-xs text-muted tabular-nums">
                  {formatPesos(format, top * part)}
                </span>
              </div>
            ))}
          <div className={`${line} bottom-0 border-muted!`} />
          <ol className="absolute inset-0 grid grid-cols-12">
            {months.map(({ month, cents }, index) => (
              <li key={month} tabIndex={-1} className="group relative flex items-end justify-center outline-none">
                {cents > 0 && (
                  <div
                    className="w-3/5 max-w-6 rounded-t bg-accent group-hover:opacity-80 group-focus:opacity-80 forced-colors:bg-[CanvasText]"
                    style={{ height: `max(3px, ${(cents / top) * 100}%)` }}
                  />
                )}
                <p
                  className={`pointer-events-none absolute z-10 hidden rounded-md border border-border bg-background px-2.5 py-1.5 text-sm whitespace-nowrap shadow-sm group-hover:block group-focus:block ${
                    index < 4 ? "left-0" : index > 7 ? "right-0" : "left-1/2 -translate-x-1/2"
                  }`}
                  style={{ bottom: `min(calc(${top ? (cents / top) * 100 : 0}% + 0.5rem), calc(100% - 2rem))` }}
                >
                  <span className="block font-semibold tabular-nums">{formatPesos(format, cents)}</span>
                  <span className="text-muted">{full(month)}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
        <ol className="mt-2 grid grid-cols-12 text-center text-xs text-muted">
          {months.map(({ month }, index) => (
            // En el celular, mes por medio: el actual siempre.
            <li key={month} className={index % 2 ? "" : "max-sm:invisible"}>
              {format.dateTime(date(month), { month: "short", timeZone: "UTC" })}
            </li>
          ))}
        </ol>
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{monthLabel}</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {months.map(({ month, cents }) => (
            <tr key={month}>
              <th scope="row">{full(month)}</th>
              <td>{formatPesos(format, cents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
