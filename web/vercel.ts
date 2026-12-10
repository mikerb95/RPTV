/**
 * Configuración de Vercel en TypeScript (reemplaza a vercel.json). Dueño: Agente 5.
 *
 * Cuando se instale @vercel/config (pnpm add -D @vercel/config), agrega arriba:
 *   import type { VercelConfig } from "@vercel/config/v1";
 * y tipa el objeto: `export const config: VercelConfig = { ... }`. Las cabeceras ya están listas.
 *
 * CSP: va en modo "Report-Only" porque Next.js inyecta scripts en línea para hidratar y next-themes
 * usa un script en línea para evitar el parpadeo del tema; una CSP estricta sin nonce los bloquearía.
 * Para aplicarla de verdad, revisa la consola en producción unos días y luego cambia la clave a
 * "Content-Security-Policy" (ver docs/DESPLIEGUE.md).
 */

const csp = [
  "default-src 'self'",
  // 'unsafe-inline': scripts de hidratación de Next y de next-themes. vercel.live: barra de Vercel en previsualizaciones.
  "script-src 'self' 'unsafe-inline' https://vercel.live",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com https://vercel.live https://vercel.com",
  "font-src 'self' data: https://vercel.live",
  "connect-src 'self' https://vercel.live wss://ws-us3.pusher.com",
  // Solo el reproductor de YouTube en modo de privacidad mejorada.
  "frame-src https://www.youtube-nocookie.com https://vercel.live",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Ni cámara, ni micrófono, ni ubicación. El reproductor de YouTube necesita autoplay, pantalla completa y PiP.
  {
    key: "Permissions-Policy",
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), autoplay=(self "https://www.youtube-nocookie.com"), fullscreen=(self "https://www.youtube-nocookie.com"), picture-in-picture=(self "https://www.youtube-nocookie.com")',
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Content-Security-Policy-Report-Only", value: csp },
];

export const config = {
  framework: "nextjs",
  installCommand: "pnpm install --frozen-lockfile",
  buildCommand: "pnpm build",
  regions: ["iad1"],
  headers: [
    { source: "/(.*)", headers: securityHeaders },
    // El panel y el ingreso nunca se indexan ni se guardan en cachés compartidas.
    {
      source: "/:locale(es|en)/(panel|ingresar|sign-in)(.*)",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Cache-Control", value: "private, no-store" },
      ],
    },
  ],
};
