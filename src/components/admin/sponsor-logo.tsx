export function SponsorLogo({ url }: { url: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      className="h-14 w-28 rounded-md border border-border bg-white object-contain p-1"
    />
  );
}
