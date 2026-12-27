import type { MetadataRoute } from "next";

/** Sin SITE_URL es una versión de prueba: que no aparezca en los buscadores. */
export default function robots(): MetadataRoute.Robots {
  const site = process.env.SITE_URL;
  if (!site) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/*/panel", "/*/admin"] },
    sitemap: new URL("/sitemap.xml", site).href,
  };
}
