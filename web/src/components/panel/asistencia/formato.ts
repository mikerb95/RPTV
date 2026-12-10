import { inicioDia, minutosAHora, type FechaISO } from "@/lib/asistencia/calculo/tiempo";

/** Minutos como "h:mm" (8:05). Cero se muestra como guion corto de tabla. */
export function hm(min: number, vacio = "0:00"): string {
  if (!min) return vacio;
  const s = min < 0 ? "-" : "";
  const a = Math.abs(Math.round(min));
  return `${s}${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`;
}

/** Minutos locales como hora de reloj "08:05". */
export const reloj = (minLocal: number | null) => (minLocal === null ? "" : minutosAHora(minLocal));

/** Fecha local legible ("miércoles, 9 de diciembre de 2026"). */
export function fechaLarga(f: FechaISO, locale: string, opciones: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", { ...opciones, timeZone: "UTC" }).format(new Date(inicioDia(f) * 60_000));
}

export const fechaCorta = (f: FechaISO, locale: string) => fechaLarga(f, locale, { day: "numeric", month: "short" });

export function horaInstante(d: Date | string, locale: string) {
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Bogota" }).format(new Date(d));
}

export function fechaHoraInstante(d: Date | string, locale: string) {
  return new Intl.DateTimeFormat(locale === "es" ? "es-CO" : "en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Bogota" }).format(new Date(d));
}

export function pesos(n: number, locale: string) {
  return new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
}
