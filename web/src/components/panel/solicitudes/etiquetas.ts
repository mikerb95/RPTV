/**
 * asunto y presupuesto llegan del sitio como CLAVES (Agente 2), no como texto. Las etiquetas viven en
 * messages/*\/site.json bajo site.forms: tipos (proyecto), areas (hoja de vida) y presupuestos.
 * Si la clave no existe se muestra tal cual (datos viejos o texto libre).
 */
type Traductor = { (clave: string): string; has: (clave: string) => boolean };

function traducir(t: Traductor, grupo: string, valor: string) {
  const clave = `${grupo}.${valor}`;
  return /^[\w-]+$/.test(valor) && t.has(clave) ? t(clave) : valor;
}

export function etiquetaAsunto(t: Traductor, tipo: string, asunto: string | null) {
  if (!asunto) return null;
  return traducir(t, tipo === "hoja_de_vida" ? "areas" : "tipos", asunto);
}

export function etiquetaPresupuesto(t: Traductor, presupuesto: string | null) {
  return presupuesto ? traducir(t, "presupuestos", presupuesto) : null;
}
