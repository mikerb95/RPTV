import type { StaticPathname } from "@/i18n/routing";

/**
 * Datos de la portada que no son texto traducible: slugs, colores de programa, cifras y destinos.
 * Los textos viven en messages/<idioma>/home.json.
 */

/**
 * Cifras de la banda ámbar. Salen del sitio actual de RPTV (diagnóstico del 7 de diciembre de 2026).
 * PENDIENTE con RPTV: confirmar cada cifra y su fecha de corte antes de publicar.
 */
export const CIFRAS = [
  { key: "canales", valor: "35" },
  { key: "seguidores", valor: "2,8 M" },
  { key: "personas", valor: "6.005.281" },
  { key: "salas", valor: "+30" },
] as const;

export type Motivo = "testigo" | "mundo" | "kurda" | "noticias";

/** Producciones destacadas. El slug coincide con src/content/producciones.ts (Agente 2). */
export const DESTACADAS: { slug: string; titulo: string; color: string; motivo: Motivo }[] = [
  { slug: "testigo-directo", titulo: "Testigo Directo", color: "var(--prog-testigo)", motivo: "testigo" },
  { slug: "impacto-mundo", titulo: "Impacto Mundo", color: "var(--prog-impacto-mundo)", motivo: "mundo" },
  { slug: "kurda-konducta", titulo: "Kurda Konducta", color: "var(--prog-kurda)", motivo: "kurda" },
  { slug: "noticias-rptv", titulo: "Noticias RPTV", color: "var(--prog-noticias)", motivo: "noticias" },
];

export type ServicioKey = "produccion" | "vivo" | "agencia" | "estudio" | "academia";

export const SERVICIOS: { key: ServicioKey; href: StaticPathname }[] = [
  { key: "produccion", href: "/servicios" },
  { key: "vivo", href: "/servicios" },
  { key: "agencia", href: "/agencia" },
  { key: "estudio", href: "/estudio" },
  { key: "academia", href: "/academia" },
];

export const PASOS = ["brief", "preproduccion", "rodaje", "posproduccion", "emision"] as const;
export type Paso = (typeof PASOS)[number];

/** Código de tiempo SMPTE a 25 cuadros (PAL, el estándar de televisión en Colombia). */
export function timecode(totalFrames: number, fps = 25) {
  const f = Math.floor(totalFrames) % fps;
  const s = Math.floor(totalFrames / fps);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600) % 24)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
}

/** Separa una cifra en caracteres: los dígitos ruedan como un odómetro, el resto queda fijo. */
export function partesCifra(valor: string) {
  return Array.from(valor).map((ch) => (/\d/.test(ch) ? { tipo: "digito" as const, n: Number(ch) } : { tipo: "fijo" as const, ch }));
}
