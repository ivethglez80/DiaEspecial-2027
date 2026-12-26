// La pareja escribe la hora del lugar del evento; se guarda el instante exacto.

/** Lo que marca el reloj en esa zona: "2027-10-16T17:00". */
export function toLocalTime(instant: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(instant)
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function fromLocalTime(local: string, timeZone: string) {
  const wall = Date.parse(`${local}Z`);
  const offsetAt = (time: number) =>
    Date.parse(`${toLocalTime(new Date(time), timeZone)}Z`) - time;
  // Dos pasos: el primero puede caer del otro lado de un cambio de hora.
  const guess = wall - offsetAt(wall);
  return new Date(wall - offsetAt(guess));
}
