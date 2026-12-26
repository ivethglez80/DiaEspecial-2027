/** Los logos están en sitios ajenos: se muestran tal cual, sin optimizar. */
export function SponsorLogo({ url, name }: { url: string; name: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={name}
      referrerPolicy="no-referrer"
      className="h-14 w-28 rounded-md border border-border bg-white object-contain p-1 text-xs text-black"
    />
  );
}
