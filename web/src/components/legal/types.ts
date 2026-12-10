/** Estructura de los documentos legales en messages/<idioma>/legal.json (se leen con t.raw). */
export type LegalBlock =
  | string
  | { h3: string }
  | { list: string[] }
  | { ol: string[] }
  | { note: string }
  | { table: { caption?: string; head: string[]; rows: string[][] } }
  /** Modelo imprimible de autorización (solo biométricos). */
  | { modelo: true }
  /** Botón para reabrir el aviso de cookies (solo cookies). */
  | { prefs: true };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

export type LegalDocContent = {
  title: string;
  short: string;
  lead: string;
  summary: string;
  metaDescription: string;
  sections: LegalSection[];
};

export type ModeloContent = {
  title: string;
  intro: string;
  fields: string[];
  options: string[];
  closing: string;
  signature: string;
};
