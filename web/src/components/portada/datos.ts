/**
 * Material real de RPTV tomado del sitio actual (rafaelpovedatv.com) y de sus canales de YouTube.
 * Cifras: las publica RPTV en su sitio (proyectos digitales y sobre nosotros). Fecha de corte PENDIENTE de confirmar.
 */

export type Programa = {
  slug: string;
  nombre: string;
  /** Color de marca del programa, tomado de su logo y de sus miniaturas oficiales. */
  color: string;
  tinta: string;
  logo: string | null;
  foto: string;
  promo: string;
  seguidores: string;
  rubro: "investigacion" | "actualidad" | "humor";
  usuario: string;
};

export const PROGRAMAS: Programa[] = [
  { slug: "testigo-directo", nombre: "Testigo Directo", color: "#1d5bd8", tinta: "#ffffff", logo: "/media/programas/testigo-directo-logo.png", foto: "/media/fotos/reportero-campo.jpg", promo: "lucaj8jvTPI", seguidores: "2,8 M", rubro: "investigacion", usuario: "@testigodirecto" },
  { slug: "impacto-venezuela", nombre: "Impacto Venezuela", color: "#f2c200", tinta: "#111114", logo: "/media/programas/impacto-venezuela-logo.png", foto: "/media/fotos/reportera-transmision.jpg", promo: "iTFwR1V7D5E", seguidores: "1,8 M", rubro: "actualidad", usuario: "@impactovenezuela" },
  { slug: "impacto-mundo", nombre: "Impacto Mundo", color: "#ffd400", tinta: "#111114", logo: "/media/programas/impacto-mundo-logo.png", foto: "/media/fotos/redaccion-monitores.jpg", promo: "6lS99VeT8Fs", seguidores: "897 K", rubro: "actualidad", usuario: "@impactomundo" },
  { slug: "kurda-konducta", nombre: "Kurda Konducta", color: "#f28a1a", tinta: "#111114", logo: null, foto: "/media/fotos/camarografo-mural.jpg", promo: "HQlW4z3zmyo", seguidores: "413 K", rubro: "humor", usuario: "@kurdakonducta" },
  { slug: "noticias-rptv", nombre: "Noticias RPTV", color: "#6d28d9", tinta: "#ffffff", logo: "/media/programas/noticias-rptv-logo.png", foto: "/media/fotos/control-rptv.jpg", promo: "v4amevexnvI", seguidores: "191 K", rubro: "actualidad", usuario: "@noticiasrptv" },
];

/** Autopromo que hoy corre en el hero del sitio actual, y el video institucional. */
export const VIDEO_HERO = "pdOg8lsyy48";
export const VIDEO_REEL = "XaKlOSaZgHM";

/** Canales de YouTube de los programas, para "Al aire esta semana" (RSS público). */
export const CANALES = [
  { programa: "testigo-directo", id: "UC6lqesKoprob3SKZcjKrXnw" },
  { programa: "impacto-mundo", id: "UCBZjvj864VelG4oiYsJSNFQ" },
  { programa: "kurda-konducta", id: "UC4YKJ5rhDpgSXGNz3mKfI9g" },
] as const;

export const CLIENTES = [
  "ecopetrol", "contraloria", "procuraduria", "fiscalia", "directv", "bid", "antv", "telemundo", "caracol", "senal-colombia",
  "icetex", "icfes", "supersalud", "mintransporte", "minminas", "mindefensa", "invias", "defensoria", "auditoria", "marca-colombia",
] as const;

export const NOMBRES_CLIENTES: Record<(typeof CLIENTES)[number], string> = {
  ecopetrol: "Ecopetrol", contraloria: "Contraloría General de la República", procuraduria: "Procuraduría General de la Nación",
  fiscalia: "Fiscalía General de la Nación", directv: "DirecTV", bid: "Banco Interamericano de Desarrollo", antv: "Autoridad Nacional de Televisión",
  telemundo: "Telemundo Internacional", caracol: "Caracol Internacional", "senal-colombia": "Señal Colombia", icetex: "Icetex", icfes: "Icfes",
  supersalud: "Supersalud", mintransporte: "Ministerio de Transporte", minminas: "Ministerio de Minas y Energía", mindefensa: "Ministerio de Defensa",
  invias: "Invías", defensoria: "Defensoría del Pueblo", auditoria: "Auditoría General de la República", "marca-colombia": "Marca País Colombia",
};

export const ytThumb = (id: string, calidad: "maxresdefault" | "hqdefault" = "maxresdefault") => `https://i.ytimg.com/vi/${id}/${calidad}.jpg`;
