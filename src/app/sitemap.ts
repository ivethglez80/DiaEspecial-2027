import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

const pages = ["", "/demo", "/contacto", "/registro", "/terminos", "/privacidad", "/arrepentimiento"];

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.SITE_URL?.replace(/\/$/, "");
  if (!site) return [];
  return pages.flatMap((page) =>
    routing.locales.map((locale) => ({
      url: `${site}/${locale}${page}`,
      alternates: { languages: Object.fromEntries(routing.locales.map((other) => [other, `${site}/${other}${page}`])) },
    })),
  );
}
