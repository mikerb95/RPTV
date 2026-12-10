import { diaSemana, sumarDias, type FechaISO } from "./tiempo";

/**
 * Festivos de Colombia.
 *
 * Fuentes:
 * - Ley 51 de 1983 ("Ley Emiliani"), que traslada al lunes siguiente varios festivos:
 *   http://www.secretariasenado.gov.co/senado/basedoc/ley_0051_1983.html
 * - Ley 37 de 1905 y Ley 35 de 1939 (fiestas patrias fijas), Decreto 2663 de 1950 (CST art. 177).
 * - Los festivos religiosos móviles dependen del domingo de Pascua (cómputo gregoriano).
 *
 * Fijos (no se trasladan): 1 ene, 1 may, 20 jul, 7 ago, 8 dic, 25 dic, Jueves y Viernes Santo.
 * Trasladables al lunes siguiente: 6 ene, 19 mar, 29 jun, 15 ago, 12 oct, 1 nov, 11 nov,
 * Ascensión (Pascua + 39), Corpus Christi (Pascua + 60) y Sagrado Corazón (Pascua + 68).
 */

export type Festivo = { fecha: FechaISO; nombre: string; clave: string };

/** Domingo de Pascua (algoritmo anónimo gregoriano, Meeus/Jones/Butcher). */
export function domingoDePascua(anio: number): FechaISO {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/** Traslada al lunes siguiente si la fecha no cae en lunes (Ley 51 de 1983). */
export function aLunes(fecha: FechaISO): FechaISO {
  const ds = diaSemana(fecha);
  if (ds === 1) return fecha;
  return sumarDias(fecha, ds === 0 ? 1 : 8 - ds);
}

const f = (anio: number, mes: number, dia: number): FechaISO =>
  `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

export function festivosDeColombia(anio: number): Festivo[] {
  const pascua = domingoDePascua(anio);
  const lista: Festivo[] = [
    { clave: "anio_nuevo", nombre: "Año Nuevo", fecha: f(anio, 1, 1) },
    { clave: "reyes", nombre: "Día de los Reyes Magos", fecha: aLunes(f(anio, 1, 6)) },
    { clave: "san_jose", nombre: "Día de San José", fecha: aLunes(f(anio, 3, 19)) },
    { clave: "jueves_santo", nombre: "Jueves Santo", fecha: sumarDias(pascua, -3) },
    { clave: "viernes_santo", nombre: "Viernes Santo", fecha: sumarDias(pascua, -2) },
    { clave: "trabajo", nombre: "Día del Trabajo", fecha: f(anio, 5, 1) },
    { clave: "ascension", nombre: "Ascensión del Señor", fecha: aLunes(sumarDias(pascua, 39)) },
    { clave: "corpus", nombre: "Corpus Christi", fecha: aLunes(sumarDias(pascua, 60)) },
    { clave: "sagrado_corazon", nombre: "Sagrado Corazón de Jesús", fecha: aLunes(sumarDias(pascua, 68)) },
    { clave: "san_pedro", nombre: "San Pedro y San Pablo", fecha: aLunes(f(anio, 6, 29)) },
    { clave: "independencia", nombre: "Día de la Independencia", fecha: f(anio, 7, 20) },
    { clave: "boyaca", nombre: "Batalla de Boyacá", fecha: f(anio, 8, 7) },
    { clave: "asuncion", nombre: "Asunción de la Virgen", fecha: aLunes(f(anio, 8, 15)) },
    { clave: "raza", nombre: "Día de la Diversidad Étnica y Cultural", fecha: aLunes(f(anio, 10, 12)) },
    { clave: "todos_santos", nombre: "Todos los Santos", fecha: aLunes(f(anio, 11, 1)) },
    { clave: "cartagena", nombre: "Independencia de Cartagena", fecha: aLunes(f(anio, 11, 11)) },
    { clave: "inmaculada", nombre: "Inmaculada Concepción", fecha: f(anio, 12, 8) },
    { clave: "navidad", nombre: "Navidad", fecha: f(anio, 12, 25) },
  ];
  return lista.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/**
 * Conjunto de festivos para un rango de años, con los ajustes manuales de la base:
 * `adicionales` se suman (p. ej. un día cívico decretado) y `excluidos` se quitan.
 */
export function conjuntoFestivos(
  anios: number[],
  ajustes: { adicionales?: FechaISO[]; excluidos?: FechaISO[] } = {},
): Set<FechaISO> {
  const s = new Set<FechaISO>();
  for (const a of anios) for (const fe of festivosDeColombia(a)) s.add(fe.fecha);
  for (const a of ajustes.adicionales ?? []) s.add(a);
  for (const e of ajustes.excluidos ?? []) s.delete(e);
  return s;
}
