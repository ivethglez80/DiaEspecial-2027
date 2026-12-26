/** Números al azar que siempre salen iguales para el mismo texto. */
function randomFrom(text: string) {
  let seed = 2166136261;
  for (const char of text) seed = Math.imul(seed ^ char.codePointAt(0)!, 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export type Point = { x: number; y: number };
const round = (value: number) => Math.round(value * 100) / 100;

/** De dónde a dónde va la línea, en centésimos del ancho. */
const START: Point = { x: 17, y: 48 };
const END: Point = { x: 83, y: 100 };
const STEPS = 6;

/**
 * La constelación de una pareja: sale de sus nombres y su fecha, así que
 * siempre es la misma para ellos y distinta de las demás.
 */
export function constellation(names: string[], eventAt: string) {
  const random = randomFrom([...names, eventAt].join("|"));
  const side = random() < 0.5 ? 1 : -1;
  const points = Array.from({ length: STEPS + 1 }, (_, index): Point => {
    if (index === 0) return START;
    if (index === STEPS) return END;
    const along = (index + (random() - 0.5) * 0.5) / STEPS;
    const away = (6 + random() * 11) * (index % 2 ? side : -side);
    // `away` es la distancia a la recta que une los dos nombres.
    return {
      x: round(START.x + (END.x - START.x) * along + away * 0.62),
      y: round(START.y + (END.y - START.y) * along - away * 0.78),
    };
  });
  // Una rama corta, para que parezca una figura y no solo un camino.
  const from = points[random() < 0.5 ? 2 : 3];
  const up = from.x > 50 ? 1 : -1;
  const branch = { x: round(from.x + up * (9 + random() * 8)), y: round(from.y - up * (10 + random() * 6)) };
  return { points, branch: [from, branch] };
}
