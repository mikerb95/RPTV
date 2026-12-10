/**
 * Configuración de Vercel en TypeScript (reemplaza a vercel.json). Dueño: Agente 5.
 *
 * CSP aplicada (no solo informe). Permite scripts en línea porque Next.js los inyecta para hidratar y
 * next-themes y el layout usan uno para el tema y la marca "js"; una CSP sin 'unsafe-inline' exigiría
 * nonce por petición y volvería dinámicas todas las páginas (ver docs/DESPLIEGUE.md).
 */

import type { VercelConfig } from "@vercel/config/v1";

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
  { key: "Content-Security-Policy", value: csp },
];

export const config: VercelConfig = {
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
