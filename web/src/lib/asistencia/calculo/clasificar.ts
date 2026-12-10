import type { Parametros } from "./parametros";
import { diaSemana, fechaDeMinutos, inicioDia, type FechaISO } from "./tiempo";
import type { Intervalo } from "./emparejar";

const DIA = 24 * 60;

/** Tramo homogéneo de un intervalo: mismo día calendario y misma franja (diurna o nocturna). */
export type Tramo = { ini: number; fin: number; fecha: FechaISO; nocturno: boolean; festivo: boolean };

/** Domingo o festivo (Ley 51 de 1983 y ajustes de la base). */
export function esDiaFestivo(fecha: FechaISO, festivos: Set<FechaISO>): boolean {
  return diaSemana(fecha) === 0 || festivos.has(fecha);
}

/**
 * Corta un intervalo en tramos en la medianoche y en los límites de la franja nocturna del día.
 * La franja nocturna de cada día va de 00:00 a `finNocturno` y de `inicioNocturno` a 24:00, con los
 * parámetros vigentes en ese día calendario (la Ley 2466 movió el inicio a las 19:00 el 25 dic 2025).
 */
export function tramos(intervalo: Intervalo, festivos: Set<FechaISO>, params: (f: FechaISO) => Parametros): Tramo[] {
  const out: Tramo[] = [];
  let t = intervalo.ini;
  while (t < intervalo.fin) {
    const fecha = fechaDeMinutos(t);
    const base = inicioDia(fecha);
    const p = params(fecha);
    const cortes = [base + p.finNocturno, base + p.inicioNocturno, base + DIA].filter((c) => c > t);
    const fin = Math.min(intervalo.fin, ...cortes);
    const mdd = t - base;
    out.push({ ini: t, fin, fecha, nocturno: mdd < p.finNocturno || mdd >= p.inicioNocturno, festivo: esDiaFestivo(fecha, festivos) });
    t = fin;
  }
  return out;
}
