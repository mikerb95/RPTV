import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Permite que varios agentes corran `next dev` a la vez sin pisarse: NEXT_DIST_DIR=.next-a1
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // forbidden() responde 403 cuando el rol no alcanza (panel).
  experimental: {
    authInterrupts: true,
    // Importar el Excel del reloj de huella: archivos de hasta ~40.000 marcaciones.
    serverActions: { bodySizeLimit: "5mb" },
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
};

export default withNextIntl(nextConfig);
