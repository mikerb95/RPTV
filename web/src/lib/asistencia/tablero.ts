import type { HorarioCalculo, JornadaCalculada } from "./calculo/jornada";
import { duracionTurno } from "./calculo/jornada";
import { horaAMinutos, inicioDia } from "./calculo/tiempo";

/** Estado de una persona en el tablero del día (puro: lo usan la página y la vista de demostración). */
export type EstadoTablero = "presente" | "salio" | "pendiente" | "sinLlegar" | "novedad" | "descanso" | "incompleta";

export function estadoTablero(j: JornadaCalculada, horario: HorarioCalculo | null, ahoraMin: number): EstadoTablero {
  if (j.estado === "novedad") return "novedad";
  if (j.entrada === null) {
    if (!j.laboral || !horario) return "descanso";
    const ini = inicioDia(j.fecha) + horaAMinutos(horario.horaEntrada);
    return ahoraMin <= ini + horario.toleranciaMinutos ? "pendiente" : "sinLlegar";
  }
  if (j.alertas.includes("sin_salida")) {
    // Hoy, una entrada sin salida es normal mientras el turno no haya terminado (con 2 h de margen).
    if (horario) {
      const fin = inicioDia(j.fecha) + horaAMinutos(horario.horaEntrada) + duracionTurno(horario);
      return ahoraMin <= fin + 120 ? "presente" : "incompleta";
    }
    return "presente";
  }
  return "salio";
}

export const TONO_TABLERO: Record<EstadoTablero, "disponible" | "uso" | "alerta" | "critico" | "inactivo"> = {
  presente: "disponible",
  salio: "inactivo",
  pendiente: "uso",
  sinLlegar: "critico",
  novedad: "uso",
  descanso: "inactivo",
  incompleta: "alerta",
};
