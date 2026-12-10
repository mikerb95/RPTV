import { instanteBogota } from "../calculo/tiempo";

/**
 * Lectura de fechas y horas tal como llegan del reloj: número de serie de Excel, texto "dd/mm/aaaa hh:mm",
 * "aaaa-mm-dd hh:mm:ss", con "a. m."/"p. m." o AM/PM. Todo se interpreta como hora de pared en Bogotá.
 */

export type OrdenFecha = "dmy" | "mdy";
type Partes = { y: number; m: number; d: number };
type Hora = { h: number; mi: number; s: number };

const EPOCA_EXCEL = Date.UTC(1899, 11, 30);

function desdeSerie(n: number): { fecha: Partes | null; hora: Hora } {
  const ms = Math.round(n * 86_400_000);
  const dt = new Date(EPOCA_EXCEL + ms);
  const hora = { h: dt.getUTCHours(), mi: dt.getUTCMinutes(), s: dt.getUTCSeconds() };
  if (n < 1) return { fecha: null, hora };
  return { fecha: { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }, hora };
}

const RE_HORA = /(\d{1,2}):(\d{2})(?::(\d{2}))?(?:[.,]\d+)?\s*(a\.?\s?m\.?|p\.?\s?m\.?)?/i;

export function leerHoraTexto(t: string): Hora | null {
  const r = RE_HORA.exec(t);
  if (!r) return null;
  let h = Number(r[1]);
  const mi = Number(r[2]);
  const s = Number(r[3] ?? 0);
  const sufijo = r[4]?.toLowerCase().replace(/[^ap]/g, "");
  if (sufijo === "p" && h < 12) h += 12;
  if (sufijo === "a" && h === 12) h = 0;
  if (h > 23 || mi > 59 || s > 59) return null;
  return { h, mi, s };
}

export function leerFechaTexto(t: string, orden: OrdenFecha = "dmy"): Partes | null {
  const iso = /(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(t);
  let p: Partes | null = null;
  if (iso) p = { y: Number(iso[1]), m: Number(iso[2]), d: Number(iso[3]) };
  else {
    const r = /(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/.exec(t);
    if (!r) return null;
    let a = Number(r[1]);
    let b = Number(r[2]);
    let y = Number(r[3]);
    if (y < 100) y += 2000;
    // Si un lado pasa de 12, el orden es inequívoco.
    let dmy = orden === "dmy";
    if (a > 12) dmy = true;
    else if (b > 12) dmy = false;
    if (!dmy) [a, b] = [b, a];
    p = { y, m: b, d: a };
  }
  if (p.m < 1 || p.m > 12 || p.d < 1 || p.d > 31) return null;
  const check = new Date(Date.UTC(p.y, p.m - 1, p.d));
  if (check.getUTCMonth() !== p.m - 1) return null;
  return p;
}

/** Fecha y hora en una sola celda. */
export function leerFechaHora(valor: unknown, orden: OrdenFecha = "dmy"): Date | null {
  if (valor === null || valor === undefined || valor === "") return null;
  if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
  if (typeof valor === "number") {
    const { fecha, hora } = desdeSerie(valor);
    if (!fecha) return null;
    return instanteBogota(fecha.y, fecha.m, fecha.d, hora.h, hora.mi, hora.s);
  }
  const t = String(valor).trim();
  const f = leerFechaTexto(t, orden);
  if (!f) return null;
  // La hora va después de la fecha (separada por espacio o por "T").
  const resto = t.replace(/^\D*\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}[T\s]*/, "");
  const h = leerHoraTexto(resto);
  if (!h) return null;
  return instanteBogota(f.y, f.m, f.d, h.h, h.mi, h.s);
}

/** Fecha y hora en celdas separadas. */
export function combinarFechaHora(fecha: unknown, hora: unknown, orden: OrdenFecha = "dmy"): Date | null {
  let f: Partes | null = null;
  if (typeof fecha === "number") f = desdeSerie(Math.floor(fecha)).fecha;
  else if (fecha !== null && fecha !== undefined && fecha !== "") f = leerFechaTexto(String(fecha).trim(), orden);
  if (!f) return null;
  let h: Hora | null = null;
  if (typeof hora === "number") h = desdeSerie(hora % 1).hora;
  else if (hora !== null && hora !== undefined && hora !== "") h = leerHoraTexto(String(hora));
  if (!h) return null;
  return instanteBogota(f.y, f.m, f.d, h.h, h.mi, h.s);
}
