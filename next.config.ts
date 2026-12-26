import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const apiUrl =
  process.env.API_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:4000" : undefined);

if (!apiUrl) {
  throw new Error("Falta API_URL: la dirección del back. Ver .env.example");
}

const nextConfig: NextConfig = {
  // El navegador solo habla con este sitio, que reenvía /api al back. Así la
  // cookie de sesión es del mismo dominio y no hace falta CORS.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default createNextIntlPlugin()(nextConfig);
