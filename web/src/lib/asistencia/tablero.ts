import type { HorarioCalculo, JornadaCalculada } from "./calculo/jornada";
import { duracionTurno } from "./calculo/jornada";
import { horaAMinutos, inicioDia, sumarDias, type FechaISO } from "./calculo/tiempo";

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

/**
 * Jornada que el tablero muestra para una persona en la fecha dada. Un turno nocturno que empezó ayer
 * sigue siendo "el de hoy" hasta 2 h después de su salida. La usan el tablero y el inicio del panel,
 * para que los dos cuenten igual.
 */
export function jornadaDelTablero(dias: JornadaCalculada[], horario: HorarioCalculo | null, fecha: FechaISO, ahoraMin: number): JornadaCalculada | undefined {
  const ayer = dias.find((x) => x.fecha === sumarDias(fecha, -1));
  const sigueAyer = horario?.cruzaMedianoche && ayer && ayer.entrada !== null && ahoraMin < inicioDia(fecha) + horaAMinutos(horario.horaSalida) + 120;
  return sigueAyer ? ayer : dias.find((x) => x.fecha === fecha);
}

/** Presentes hoy (llegaron, aunque ya hayan salido) sobre quienes tienen turno hoy. */
export function resumenTablero(estados: EstadoTablero[]) {
  return {
    presentes: estados.filter((e) => e === "presente" || e === "salio" || e === "incompleta").length,
    conTurno: estados.filter((e) => e !== "descanso").length,
  };
}

/**
 * true si la jornada ya terminó y se puede contar en reportes e indicadores: su turno programado acabó hace
 * más de 2 h (el mismo margen del tablero), o, sin horario, ya pasó su día. Los días futuros y el turno en
 * curso quedan fuera para no contar como ausencia a quien todavía no ha llegado ni como incompleta a quien
 * aún no marca salida.
 */
export function jornadaCerrada(j: JornadaCalculada, horario: HorarioCalculo | null, ahoraMin: number): boolean {
  const fin = horario
    ? inicioDia(j.fecha) + horaAMinutos(horario.horaEntrada) + duracionTurno(horario) + 120
    : inicioDia(j.fecha) + 24 * 60;
  return ahoraMin >= fin;
}
