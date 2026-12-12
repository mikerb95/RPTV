/**
 * Material real de RPTV (fotos de rodaje, logos y videos de sus canales) repartido por página.
 * Todo vive en public/media; viene del sitio actual de RPTV y de sus canales de YouTube.
 */

const F = (n: string) => `/media/fotos/${n}.jpg`;

/** Foto de cabecera de cada página interna. */
export const FOTO_PAGINA = {
  producciones: F("rodaje-entrevista"),
  servicios: F("equipo-camioneta"),
  estudio: F("iluminacion"),
  agencia: F("redaccion-noticias"),
  academia: F("camarografo-mural"),
  nosotros: F("equipo-calle"),
  contacto: F("sede"),
  trabaja: F("reportero-set"),
} as const;

export const FOTO_DIRECTOR = F("rafael-poveda");
export const FOTO_ESTUDIO = F("entrevista-estudio");
export const FOTO_SEDE = F("sede");

/** Foto por servicio (ids de content/servicios.ts). */
export const FOTO_SERVICIO: Record<string, string> = {
  produccion: F("rodaje-entrevista"),
  vivo: F("sala-de-control"),
  agencia: F("redaccion-noticias"),
  marcas: F("camarografo-mural"),
  posproduccion: F("edicion-audio"),
  alquiler: F("dolly-set"),
};

/** Foto por categoría de equipos (ids de content/estudio.ts). */
export const FOTO_EQUIPO: Record<string, string> = {
  camaras: F("camara-estudio"),
  optica: F("equipo-camioneta"),
  iluminacion: F("iluminacion"),
  audio: F("edicion-audio"),
  drones: F("equipo-calle"),
  soportes: F("dolly-set"),
  salas: F("editor"),
};

/** Foto por línea de la academia (ids de content/academia.ts). */
export const FOTO_ACADEMIA: Record<string, string> = {
  periodismo: F("reportera-transmision"),
  camara: F("camara-estudio"),
  edicion: F("editor"),
  presentacion: F("presentador"),
};

/** Fotos que acompañan los pasos del proceso, en el mismo orden. */
export const FOTOS_PROCESO = [F("redaccion-monitores"), F("rodaje-entrevista"), F("edicion-audio"), F("sala-de-control")];
export const FOTOS_AGENCIA = [F("reportera-en-calle"), F("redaccion-noticias"), F("control-rptv"), F("sala-de-control")];

/** Miniatura local de un video de YouTube (public/media/video), con la de YouTube como respaldo. */
const LOCALES = new Set(["6lS99VeT8Fs", "HQlW4z3zmyo", "XaKlOSaZgHM", "iTFwR1V7D5E", "lucaj8jvTPI", "pdOg8lsyy48", "v4amevexnvI"]);
export const miniatura = (id: string) => (LOCALES.has(id) ? `/media/video/${id}.jpg` : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
