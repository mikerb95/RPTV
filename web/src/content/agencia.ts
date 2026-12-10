import type { L } from "./types";

/** Agencia de noticias. PENDIENTE con RPTV: lista de medios aliados, cobertura geográfica y tiempos de entrega. */
export const pasosAgencia: { titulo: L; texto: L }[] = [
  {
    titulo: { es: "Nos cuenta la historia", en: "You tell us the story" },
    texto: {
      es: "Su oficina de prensa nos comparte el hecho, las fuentes y el contexto.",
      en: "Your press office shares the facts, sources and context with us.",
    },
  },
  {
    titulo: { es: "La cubrimos como noticia", en: "We cover it as news" },
    texto: {
      es: "Nuestro equipo periodístico graba, entrevista y verifica con criterio editorial.",
      en: "Our newsroom shoots, interviews and fact-checks with editorial judgment.",
    },
  },
  {
    titulo: { es: "La entregamos lista", en: "We deliver it ready" },
    texto: {
      es: "Producimos la nota en video, audio y texto, en formatos listos para emitir.",
      en: "We produce the story in video, audio and text, ready to broadcast.",
    },
  },
  {
    titulo: { es: "Llega a la red", en: "It reaches the network" },
    texto: {
      es: "La distribuimos a medios y emisoras aliadas y le enviamos el informe de publicación.",
      en: "We distribute it to partner outlets and stations and send you a publication report.",
    },
  },
];

export const paraQuien: { titulo: L; texto: L }[] = [
  {
    titulo: { es: "Oficinas de prensa", en: "Press offices" },
    texto: { es: "Entidades públicas, gremios y fundaciones con anuncios de interés general.", en: "Public bodies, trade groups and foundations with news of public interest." },
  },
  {
    titulo: { es: "Empresas", en: "Companies" },
    texto: { es: "Lanzamientos, resultados e iniciativas que merecen cobertura periodística.", en: "Launches, results and initiatives that deserve news coverage." },
  },
  {
    titulo: { es: "Medios y emisoras", en: "Outlets and stations" },
    texto: { es: "Contenido verificado y listo para emitir que complementa su parrilla.", en: "Verified, broadcast-ready content to complement your schedule." },
  },
];
