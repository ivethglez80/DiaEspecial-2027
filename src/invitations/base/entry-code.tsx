import { encode } from "uqr";

/** QR que se muestra en la entrada. Siempre negro sobre blanco, para que se lea. */
export function EntryCode({ value, label }: { value: string; label: string }) {
  const { data, size } = encode(value, { border: 3 });
  const path = data
    .flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="inline-block w-56 max-w-full bg-white"
    >
      <path d={path} fill="#000" />
    </svg>
  );
}
