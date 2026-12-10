/**
 * Opciones de los formularios del sitio. Las etiquetas visibles están en messages/<idioma>/site.json
 * (site.forms.tipos, site.forms.presupuestos, site.forms.areas).
 */
export const TIPOS_PROYECTO = ["programa", "documental", "transmision", "marca", "posproduccion", "alquiler", "agencia", "academia", "otro"] as const;
export type TipoProyecto = (typeof TIPOS_PROYECTO)[number];

/** Rangos en pesos colombianos para orientar la propuesta. PENDIENTE: validar los rangos con el área comercial de RPTV. */
export const PRESUPUESTOS = ["por_definir", "hasta_20", "20_50", "50_150", "mas_150"] as const;
export type Presupuesto = (typeof PRESUPUESTOS)[number];

export const AREAS_EMPLEO = ["periodismo", "produccion", "camara", "edicion", "digital", "comercial", "otra"] as const;
export type AreaEmpleo = (typeof AREAS_EMPLEO)[number];

export function esTipoProyecto(v: unknown): v is TipoProyecto {
  return typeof v === "string" && (TIPOS_PROYECTO as readonly string[]).includes(v);
}
