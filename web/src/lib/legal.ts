/** Versión vigente de la política de tratamiento de datos. La actualiza el Agente 5; los formularios la guardan con cada autorización. */
export const POLITICA_DATOS_VERSION = "2026-12-01";

/** Documentos legales públicos del sitio. La clave es la ruta interna bajo /legal y el espacio de textos en messages/<idioma>/legal.json. */
export const LEGAL_DOCS = ["privacidad", "aviso-de-privacidad", "terminos", "cookies", "accesibilidad"] as const;
/**
 * Documentos internos: son para el personal y solo se muestran dentro del panel (con sesión), nunca en /legal,
 * en el pie, en el sitemap ni enlazados desde los documentos públicos.
 */
export const LEGAL_DOCS_INTERNOS = ["biometricos"] as const;
export type LegalDocPublico = (typeof LEGAL_DOCS)[number];
export type LegalDocKey = LegalDocPublico | (typeof LEGAL_DOCS_INTERNOS)[number];

/** Versión y fecha de entrada en vigencia de cada documento (AAAA-MM-DD). Si cambia el texto de fondo, sube la versión y la fecha. */
export const LEGAL_VERSIONS: Record<LegalDocKey, { version: string; vigencia: string }> = {
  privacidad: { version: "1.0", vigencia: POLITICA_DATOS_VERSION },
  "aviso-de-privacidad": { version: "1.0", vigencia: POLITICA_DATOS_VERSION },
  terminos: { version: "1.0", vigencia: "2026-12-01" },
  cookies: { version: "1.0", vigencia: "2026-12-01" },
  biometricos: { version: "1.0", vigencia: "2026-12-01" },
  accesibilidad: { version: "1.0", vigencia: "2026-12-01" },
};

/** Clave de localStorage del consentimiento de cookies y evento que se emite cuando cambia. */
export const CONSENT_STORAGE_KEY = "rptv-consentimiento";
export const CONSENT_EVENT = "rptv:consentimiento";
/** Versión del texto del aviso de cookies: si cambia, se vuelve a preguntar. */
export const CONSENT_VERSION = "1";
/** Evento para volver a mostrar el aviso de cookies (botón "Cambiar preferencias" de la política). */
export const CONSENT_OPEN_EVENT = "rptv:consentimiento-abrir";

export type Consentimiento = { v: string; analitica: boolean; fecha: string };

/** Lee el consentimiento guardado. null si no hay, si es de otra versión o si se llama en el servidor. Úsalo antes de cargar analítica. */
export function leerConsentimiento(): Consentimiento | null {
  if (typeof window === "undefined") return null;
  try {
    const c = JSON.parse(localStorage.getItem(CONSENT_STORAGE_KEY) ?? "null") as Consentimiento | null;
    return c && c.v === CONSENT_VERSION ? c : null;
  } catch {
    return null;
  }
}
