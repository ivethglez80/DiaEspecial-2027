import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { apiUrl } from "./src/lib/api-url";

const nextConfig: NextConfig = {
  // El navegador solo habla con este sitio, que reenvía /api al back. Así la
  // cookie de sesión es del mismo dominio y no hace falta CORS.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default createNextIntlPlugin()(nextConfig);
