import type { NextConfig } from "next";

const intestazioni = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer" },
];

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  // La demo legge le foto finte dal disco: vanno copiate insieme alla funzione.
  outputFileTracingIncludes: { "/api/demo": ["./dati-finti/*.jpg"] },
  headers: async () => [{ source: "/:path*", headers: intestazioni }],
};

export default config;
