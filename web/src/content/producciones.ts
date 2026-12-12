import type { L } from "./types";

/**
 * Catálogo de producciones propias de RPTV.
 * PENDIENTE con RPTV: sinopsis aprobadas, temporadas, año de estreno, canales de emisión,
 * créditos por programa e IDs de YouTube. Los IDs de YouTube son las promos oficiales de cada canal.
 */
export const TIPOS = ["investigacion", "actualidad", "humor", "agencia", "documental"] as const;
export type TipoProduccion = (typeof TIPOS)[number];

export type Credito = { rol: L; nombre: string };

export type Produccion = {
  slug: string;
  titulo: string;
  /** El primero es el tipo principal (antetítulo del póster). */
  tipos: TipoProduccion[];
  /** Color de programa de la identidad (variable CSS). */
  color: string;
  logline: L;
  sinopsis: L<string[]>;
  formato: L;
  /** PENDIENTE: null hasta que RPTV confirme. */
  temporadas: L | null;
  /** Dónde se emite. PENDIENTE: confirmar canales con RPTV. */
  emision: L | null;
  /** Año de estreno. PENDIENTE. */
  estreno: number | null;
  /** ID del video de YouTube (promo oficial del programa en su canal). */
  youtubeId: string | null;
  /** Foto real de rodaje del programa (public/media/fotos). */
  foto: string;
  /** Logo oficial del programa, si existe (public/media/programas). */
  logo: string | null;
  /** Dato destacado con fecha y fuente cuando exista. */
  dato: { valor: string; texto: L } | null;
  creditos: Credito[];
};

const PRODUCE_RPTV: Credito = { rol: { es: "Una producción de", en: "A production by" }, nombre: "Rafael Poveda Televisión" };
// PENDIENTE: confirmar la dirección de cada programa; hoy solo consta Rafael Poveda como director general de la productora.
const DIRECCION_GENERAL: Credito = { rol: { es: "Dirección general", en: "Executive director" }, nombre: "Rafael Poveda" };

export const producciones: Produccion[] = [
  {
    slug: "testigo-directo",
    titulo: "Testigo Directo",
    tipos: ["investigacion", "documental"],
    color: "var(--prog-testigo)",
    logline: {
      es: "Historias reales contadas por quienes las vivieron, con la investigación periodística como columna vertebral.",
      en: "True stories told by the people who lived them, built on rigorous investigative reporting.",
    },
    sinopsis: {
      es: [
        "Testigo Directo reconstruye casos reales a partir de la voz de sus protagonistas: víctimas, testigos, investigadores y familias que aceptan contar lo que pasó frente a la cámara.",
        "Cada episodio combina entrevistas, archivo y trabajo de campo para llegar a la historia completa, sin sensacionalismo y con contexto. Es la marca más vista de RPTV y la que más lejos ha llevado su periodismo.",
      ],
      en: [
        "Testigo Directo reconstructs real cases through the voices of those at their center: victims, witnesses, investigators and families who agree to tell what happened on camera.",
        "Each episode combines interviews, archive footage and field reporting to reach the full story, with context and without sensationalism. It is RPTV's most watched brand and the one that has carried its journalism the farthest.",
      ],
    },
    formato: { es: "Serie documental de investigación", en: "Investigative documentary series" },
    temporadas: null,
    // Cifra tomada del sitio actual de RPTV. PENDIENTE: confirmar número de canales y fecha de corte.
    emision: { es: "35 canales en el mundo y YouTube", en: "35 channels worldwide and YouTube" },
    estreno: null,
    youtubeId: "lucaj8jvTPI",
    foto: "/media/fotos/reportero-campo.jpg",
    logo: "/media/programas/testigo-directo-logo.png",
    // PENDIENTE: confirmar cifra y fecha de corte (sitio actual de RPTV).
    dato: { valor: "2,8 M", texto: { es: "seguidores en redes", en: "followers across platforms" } },
    creditos: [PRODUCE_RPTV, DIRECCION_GENERAL],
  },
  {
    slug: "impacto-mundo",
    titulo: "Impacto Mundo",
    tipos: ["actualidad"],
    color: "var(--prog-impacto-mundo)",
    logline: {
      es: "La actualidad internacional explicada con reportería propia y una mirada latinoamericana.",
      en: "International news explained through original reporting and a Latin American perspective.",
    },
    sinopsis: {
      es: [
        "Impacto Mundo sigue los hechos que mueven la agenda global y los aterriza para la audiencia hispanohablante: qué pasó, por qué importa y a quién afecta.",
        "Formato ágil, pensado para plataformas digitales, con el sello informativo de la agencia de noticias de RPTV.",
      ],
      en: [
        "Impacto Mundo follows the stories driving the global agenda and makes them clear for Spanish-speaking audiences: what happened, why it matters and who it affects.",
        "A fast-paced format designed for digital platforms, backed by the newsroom of RPTV's news agency.",
      ],
    },
    formato: { es: "Informativo de actualidad internacional", en: "International current affairs" },
    temporadas: null,
    emision: null,
    estreno: null,
    youtubeId: "6lS99VeT8Fs",
    foto: "/media/fotos/redaccion-monitores.jpg",
    logo: "/media/programas/impacto-mundo-logo.png",
    dato: null,
    creditos: [PRODUCE_RPTV, DIRECCION_GENERAL],
  },
  {
    slug: "impacto-venezuela",
    titulo: "Impacto Venezuela",
    tipos: ["actualidad"],
    color: "var(--prog-impacto-ve)",
    logline: {
      es: "Lo que pasa en Venezuela, contado con rigor para quienes viven dentro y fuera del país.",
      en: "What is happening in Venezuela, reported with rigor for audiences inside and outside the country.",
    },
    sinopsis: {
      es: [
        "Impacto Venezuela cubre la actualidad política, económica y social del país vecino con fuentes verificadas y contexto.",
        "Habla también a la diáspora venezolana en Colombia y el resto del continente, una audiencia que busca información confiable sobre su país.",
      ],
      en: [
        "Impacto Venezuela covers the country's political, economic and social news with verified sources and context.",
        "It also speaks to the Venezuelan diaspora in Colombia and across the Americas, an audience looking for reliable information about home.",
      ],
    },
    formato: { es: "Informativo de actualidad", en: "Current affairs news" },
    temporadas: null,
    emision: null,
    estreno: null,
    youtubeId: "iTFwR1V7D5E",
    foto: "/media/fotos/reportera-transmision.jpg",
    logo: "/media/programas/impacto-venezuela-logo.png",
    dato: null,
    creditos: [PRODUCE_RPTV, DIRECCION_GENERAL],
  },
  {
    slug: "noticias-rptv",
    titulo: "Noticias RPTV",
    tipos: ["agencia", "actualidad"],
    color: "var(--prog-noticias)",
    logline: {
      es: "El servicio informativo de la agencia: notas listas para emitir que llegan a medios aliados en todo el país.",
      en: "The agency's news service: broadcast-ready stories delivered to partner outlets across the country.",
    },
    sinopsis: {
      es: [
        "Noticias RPTV es la vitrina de la agencia de noticias de la productora. Reúne las notas que el equipo periodístico produce cada día para medios, emisoras y plataformas aliadas.",
        "Cada pieza se entrega en formatos listos para televisión, radio y redes, con la verificación y el estilo editorial de RPTV.",
      ],
      en: [
        "Noticias RPTV is the showcase of the company's news agency. It gathers the stories the newsroom produces every day for partner broadcasters, radio stations and platforms.",
        "Every piece is delivered in formats ready for TV, radio and social media, with RPTV's verification standards and editorial style.",
      ],
    },
    formato: { es: "Noticiero y agencia de contenidos", en: "Newscast and content agency" },
    temporadas: null,
    emision: null,
    estreno: null,
    youtubeId: "v4amevexnvI",
    foto: "/media/fotos/control-rptv.jpg",
    logo: "/media/programas/noticias-rptv-logo.png",
    dato: null,
    creditos: [PRODUCE_RPTV, DIRECCION_GENERAL],
  },
  {
    slug: "kurda-konducta",
    titulo: "Kurda Konducta",
    tipos: ["humor"],
    color: "var(--prog-kurda)",
    logline: {
      es: "Humor con identidad colombiana, hecho para las redes y para quienes se ríen de sí mismos.",
      en: "Comedy with a Colombian accent, made for social media and for people who can laugh at themselves.",
    },
    sinopsis: {
      es: [
        "Kurda Konducta es la marca de humor de RPTV: piezas cortas que retratan la vida cotidiana con ironía y cercanía.",
        "Nació en el entorno digital y conversa con su audiencia en el lenguaje de cada plataforma.",
      ],
      en: [
        "Kurda Konducta is RPTV's comedy brand: short pieces that portray everyday life with irony and warmth.",
        "Born on digital platforms, it speaks to its audience in each platform's own language.",
      ],
    },
    formato: { es: "Humor para plataformas digitales", en: "Comedy for digital platforms" },
    temporadas: null,
    emision: null,
    estreno: null,
    youtubeId: "HQlW4z3zmyo",
    foto: "/media/fotos/camarografo-mural.jpg",
    logo: null,
    dato: null,
    creditos: [PRODUCE_RPTV, DIRECCION_GENERAL],
  },
];

export function getProduccion(slug: string) {
  return producciones.find((p) => p.slug === slug) ?? null;
}
