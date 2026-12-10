import { BUCKETS, type Buckets, type JornadaCalculada } from "./jornada";
import type { Parametros } from "./parametros";
import type { FechaISO } from "./tiempo";

/**
 * Valores estimados de recargos y horas extras, solo como apoyo. No es liquidación de nómina:
 * no incluye prestaciones, auxilio de transporte, deducciones ni pactos particulares.
 *
 * - Valor hora = salario mensual / horas del mes, con horas del mes = (jornada semanal / 6) x 30
 *   (convención de la jornada de seis días; 42 h dan 210 h al mes).
 * - Factores sobre el valor hora (CST art. 168 y 179, Ley 2466 de 2025):
 *   ordinaria nocturna: recargo nocturno; extra diurna: 1 + extra diurna; extra nocturna: 1 + extra nocturna;
 *   dominical o festiva diurna: recargo dominical; dominical nocturna: dominical + nocturno;
 *   extra dominical diurna: 1 + extra diurna + dominical; extra dominical nocturna: 1 + extra nocturna + dominical.
 *   La hora ordinaria diurna no suma: ya la cubre el salario.
 */
export function horasMes(p: Parametros): number {
  return (p.jornadaSemanalHoras / 6) * 30;
}

export function factores(p: Parametros): Buckets {
  return {
    ordinariosDiurnos: 0,
    ordinariosNocturnos: p.recargoNocturno,
    extrasDiurnas: 1 + p.extraDiurna,
    extrasNocturnas: 1 + p.extraNocturna,
    dominicalesDiurnos: p.recargoDominical,
    dominicalesNocturnos: p.recargoDominical + p.recargoNocturno,
    extrasDominicalesDiurnas: 1 + p.extraDiurna + p.recargoDominical,
    extrasDominicalesNocturnas: 1 + p.extraNocturna + p.recargoDominical,
  };
}

/** Valor estimado por categoría para un periodo, con los parámetros vigentes en cada día. */
export function valorarPeriodo(dias: JornadaCalculada[], salarioMensual: number, params: (f: FechaISO) => Parametros) {
  const valores: Record<keyof Buckets, number> = {
    ordinariosDiurnos: 0,
    ordinariosNocturnos: 0,
    extrasDiurnas: 0,
    extrasNocturnas: 0,
    dominicalesDiurnos: 0,
    dominicalesNocturnos: 0,
    extrasDominicalesDiurnas: 0,
    extrasDominicalesNocturnas: 0,
  };
  for (const d of dias) {
    const p = params(d.fecha);
    const valorHora = salarioMensual / horasMes(p);
    const f = factores(p);
    for (const k of BUCKETS) valores[k] += (d[k] / 60) * valorHora * f[k];
  }
  const total = BUCKETS.reduce((s, k) => s + valores[k], 0);
  return { valores, total: Math.round(total) };
}
