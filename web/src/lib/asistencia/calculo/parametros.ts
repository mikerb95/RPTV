import type { FechaISO } from "./tiempo";

/**
 * Parámetros legales de Colombia con vigencia. Todo es editable desde la base (`asistencia_parametros`):
 * una fila con la misma clave y una fecha de vigencia reemplaza o complementa estos valores por defecto.
 *
 * Es información de apoyo para talento humano, NO una liquidación de nómina. Antes de usar los valores para
 * pagar, el área de nómina o el asesor laboral de RPTV debe validarlos.
 *
 * Fuentes (consultadas el 9 de diciembre de 2026):
 * - Código Sustantivo del Trabajo (CST), arts. 160, 161, 168 y 179.
 * - Ley 2101 de 2021 (reducción gradual de la jornada: 47 h desde el 15 jul 2023, 46 h desde el 15 jul 2024,
 *   44 h desde el 15 jul 2025 y 42 h desde el 15 jul 2026; art. 2 lit. c: jornadas flexibles de hasta 9 h diarias
 *   sin recargo). Texto: https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=166506
 * - Ley 1846 de 2017 (trabajo nocturno desde las 21:00).
 * - Ley 2466 de 2025 (reforma laboral): trabajo nocturno de 19:00 a 06:00 desde el 25 dic 2025; recargo dominical
 *   y festivo del 80 % desde el 1 jul 2025, 90 % desde el 1 jul 2026 y 100 % desde el 1 jul 2027.
 *   Resúmenes de prensa que lo confirman:
 *   https://www.eltiempo.com/economia/finanzas-personales/inicio-el-pago-de-las-horas-nocturnas-desde-las-7-de-la-noche-el-abc-del-cambio-que-comenzo-a-regir-a-partir-del-25-de-diciembre-3519795
 *   https://www.infobae.com/colombia/2026/04/18/el-recargo-por-trabajo-en-festivos-subira-al-90-desde-julio-asi-impactara-la-reforma-laboral-en-2026/
 * - Recargo nocturno 35 % (CST art. 168 num. 1), hora extra diurna 25 % (num. 3) y extra nocturna 75 % (num. 4).
 */

export type ClaveParametro =
  | "jornadaSemanalHoras"
  | "jornadaDiariaMaxHoras"
  | "inicioNocturno"
  | "finNocturno"
  | "recargoNocturno"
  | "extraDiurna"
  | "extraNocturna"
  | "recargoDominical"
  | "extrasDiariasMaxHoras"
  | "toleranciaDuplicadoMin"
  | "turnoMaxHoras";

export type Parametros = Record<ClaveParametro, number>;

export type VigenciaParametro = { clave: ClaveParametro; valor: number; desde: FechaISO; fuente: string };

export const CLAVES_PARAMETRO: ClaveParametro[] = [
  "jornadaSemanalHoras",
  "jornadaDiariaMaxHoras",
  "inicioNocturno",
  "finNocturno",
  "recargoNocturno",
  "extraDiurna",
  "extraNocturna",
  "recargoDominical",
  "extrasDiariasMaxHoras",
  "toleranciaDuplicadoMin",
  "turnoMaxHoras",
];

const SIEMPRE = "1990-01-01";

/** Valores por defecto. `inicioNocturno` y `finNocturno` van en minutos del día (19:00 = 1140). */
export const VIGENCIAS_POR_DEFECTO: VigenciaParametro[] = [
  { clave: "jornadaSemanalHoras", valor: 48, desde: SIEMPRE, fuente: "CST art. 161" },
  { clave: "jornadaSemanalHoras", valor: 47, desde: "2023-07-15", fuente: "Ley 2101 de 2021" },
  { clave: "jornadaSemanalHoras", valor: 46, desde: "2024-07-15", fuente: "Ley 2101 de 2021" },
  { clave: "jornadaSemanalHoras", valor: 44, desde: "2025-07-15", fuente: "Ley 2101 de 2021" },
  { clave: "jornadaSemanalHoras", valor: 42, desde: "2026-07-15", fuente: "Ley 2101 de 2021" },
  { clave: "jornadaDiariaMaxHoras", valor: 9, desde: SIEMPRE, fuente: "Ley 2101 de 2021 art. 2 lit. c" },
  { clave: "inicioNocturno", valor: 22 * 60, desde: SIEMPRE, fuente: "CST art. 160 (Ley 789 de 2002)" },
  { clave: "inicioNocturno", valor: 21 * 60, desde: "2017-07-18", fuente: "Ley 1846 de 2017" },
  { clave: "inicioNocturno", valor: 19 * 60, desde: "2025-12-25", fuente: "Ley 2466 de 2025" },
  { clave: "finNocturno", valor: 6 * 60, desde: SIEMPRE, fuente: "CST art. 160" },
  { clave: "recargoNocturno", valor: 0.35, desde: SIEMPRE, fuente: "CST art. 168 num. 1" },
  { clave: "extraDiurna", valor: 0.25, desde: SIEMPRE, fuente: "CST art. 168 num. 3" },
  { clave: "extraNocturna", valor: 0.75, desde: SIEMPRE, fuente: "CST art. 168 num. 4" },
  { clave: "recargoDominical", valor: 0.75, desde: SIEMPRE, fuente: "CST art. 179 (Ley 789 de 2002)" },
  { clave: "recargoDominical", valor: 0.8, desde: "2025-07-01", fuente: "Ley 2466 de 2025" },
  { clave: "recargoDominical", valor: 0.9, desde: "2026-07-01", fuente: "Ley 2466 de 2025" },
  { clave: "recargoDominical", valor: 1, desde: "2027-07-01", fuente: "Ley 2466 de 2025" },
  { clave: "extrasDiariasMaxHoras", valor: 2, desde: SIEMPRE, fuente: "Ley 50 de 1990 art. 22 (alerta, no bloquea)" },
  { clave: "toleranciaDuplicadoMin", valor: 2, desde: SIEMPRE, fuente: "Operativo RPTV (editable)" },
  { clave: "turnoMaxHoras", valor: 16, desde: SIEMPRE, fuente: "Operativo RPTV (editable)" },
];

/**
 * Tabla de vigencias efectiva: los ajustes de la base reemplazan una vigencia por defecto con la misma
 * clave y fecha, o se suman como una vigencia nueva.
 */
export function combinarVigencias(ajustes: VigenciaParametro[] = []): VigenciaParametro[] {
  const mapa = new Map<string, VigenciaParametro>();
  for (const v of [...VIGENCIAS_POR_DEFECTO, ...ajustes]) mapa.set(`${v.clave}|${v.desde}`, v);
  return [...mapa.values()].sort((a, b) => a.clave.localeCompare(b.clave) || a.desde.localeCompare(b.desde));
}

/** Parámetros vigentes en una fecha: para cada clave, la vigencia con mayor `desde` <= fecha. */
export function parametrosEn(fecha: FechaISO, vigencias: VigenciaParametro[] = VIGENCIAS_POR_DEFECTO): Parametros {
  const out = {} as Parametros;
  for (const clave of CLAVES_PARAMETRO) {
    let elegido: VigenciaParametro | undefined;
    for (const v of vigencias) {
      if (v.clave !== clave || v.desde > fecha) continue;
      if (!elegido || v.desde > elegido.desde) elegido = v;
    }
    out[clave] = elegido?.valor ?? VIGENCIAS_POR_DEFECTO.find((d) => d.clave === clave)!.valor;
  }
  return out;
}

/** Crea una función memorizada fecha -> parámetros para no recorrer la tabla en cada minuto. */
export function resolverParametros(ajustes: VigenciaParametro[] = []): (fecha: FechaISO) => Parametros {
  const vigencias = combinarVigencias(ajustes);
  const cache = new Map<FechaISO, Parametros>();
  return (fecha) => {
    let p = cache.get(fecha);
    if (!p) {
      p = parametrosEn(fecha, vigencias);
      cache.set(fecha, p);
    }
    return p;
  };
}
