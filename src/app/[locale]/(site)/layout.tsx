import { Brygada_1918, Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const brygada = Brygada_1918({
  variable: "--font-display",
  subsets: ["latin"],
});

/** Páginas del sitio. Las invitaciones van aparte, sin encabezado ni pie. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${geistSans.variable} ${geistMono.variable} ${brygada.variable} site flex min-h-dvh flex-col font-sans`}
    >
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
