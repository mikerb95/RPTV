/**
 * Utilidades de tiempo en America/Bogota.
 *
 * Colombia usa UTC-5 fijo y no aplica horario de verano desde 1993, así que la conversión es una
 * resta constante. Mantenerlo puro (sin Intl ni zona del proceso) hace que el motor dé el mismo
 * resultado en el servidor, en el navegador y en las pruebas.
 */
export const ZONA = "America/Bogota";
export const OFFSET_MIN = -5 * 60;
const MIN_MS = 60_000;
const DIA_MIN = 24 * 60;

/** Fecha local como texto ISO corto: "2026-03-02". */
export type FechaISO = string;

/** Minutos locales desde la época (1970-01-01 00:00 hora de Bogotá). Útil para aritmética de días. */
export function minutosLocales(instante: Date): number {
  return Math.floor(instante.getTime() / MIN_MS) + OFFSET_MIN;
}

export function desdeMinutosLocales(min: number): Date {
  return new Date((min - OFFSET_MIN) * MIN_MS);
}

/** Fecha local (YYYY-MM-DD) de un instante. */
export function fechaLocal(instante: Date): FechaISO {
  return fechaDeMinutos(minutosLocales(instante));
}

export function fechaDeMinutos(minLocal: number): FechaISO {
  const d = new Date(Math.floor(minLocal / DIA_MIN) * DIA_MIN * MIN_MS);
  return d.toISOString().slice(0, 10);
}

/** Minutos locales al inicio (00:00) de una fecha. */
export function inicioDia(fecha: FechaISO): number {
  const [y, m, d] = fecha.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / MIN_MS;
}

/** Minuto del día (0 a 1439) de un instante en hora local. */
export function minutoDelDia(instante: Date): number {
  const m = minutosLocales(instante) % DIA_MIN;
  return m < 0 ? m + DIA_MIN : m;
}

/** Día de la semana local: 0 domingo ... 6 sábado. */
export function diaSemana(fecha: FechaISO): number {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function sumarDias(fecha: FechaISO, dias: number): FechaISO {
  return fechaDeMinutos(inicioDia(fecha) + dias * DIA_MIN);
}

/** Convierte una hora de pared en Bogotá a instante UTC. */
export function instanteBogota(y: number, mes: number, d: number, h = 0, mi = 0, s = 0): Date {
  return new Date(Date.UTC(y, mes - 1, d, h, mi, s) - OFFSET_MIN * MIN_MS);
}

/** "HH:MM" a minutos del día. */
export function horaAMinutos(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function minutosAHora(min: number): string {
  const m = ((min % DIA_MIN) + DIA_MIN) % DIA_MIN;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Lista de fechas entre dos fechas, ambas incluidas. */
export function rangoFechas(desde: FechaISO, hasta: FechaISO): FechaISO[] {
  const out: FechaISO[] = [];
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) out.push(f);
  return out;
}

/** Lunes de la semana de la fecha (semana laboral de lunes a domingo). */
export function lunesDeSemana(fecha: FechaISO): FechaISO {
  const ds = diaSemana(fecha);
  return sumarDias(fecha, ds === 0 ? -6 : 1 - ds);
}
