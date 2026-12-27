import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { apiUrl } from "./src/lib/api-url";

// Los permite solo este sitio: la cámara es para el ingreso con QR.
const securityHeaders = {
  "Content-Security-Policy": "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(self), microphone=(), geolocation=(), payment=()",
  "Strict-Transport-Security": "max-age=31536000",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: Object.entries(securityHeaders).map(([key, value]) => ({ key, value })) }];
  },

  // El navegador solo habla con este sitio, que reenvía /api al back. Así la
  // cookie de sesión es del mismo dominio y no hace falta CORS.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default createNextIntlPlugin()(nextConfig);
