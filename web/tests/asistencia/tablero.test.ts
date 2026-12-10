import { describe, expect, it } from "vitest";
import type { HorarioCalculo, JornadaCalculada } from "../../src/lib/asistencia/calculo/jornada";
import { inicioDia, horaAMinutos } from "../../src/lib/asistencia/calculo/tiempo";
import { estadoTablero, jornadaDelTablero, resumenTablero } from "../../src/lib/asistencia/tablero";

const nocturno: HorarioCalculo = { horaEntrada: "22:00", horaSalida: "06:00", cruzaMedianoche: true, diasSemana: [0, 1, 2, 3, 4, 5, 6], minutosDescanso: 0, toleranciaMinutos: 10 };
const oficina: HorarioCalculo = { horaEntrada: "08:00", horaSalida: "17:00", cruzaMedianoche: false, diasSemana: [0, 1, 2, 3, 4, 5, 6], minutosDescanso: 60, toleranciaMinutos: 10 };

function jornada(fecha: string, entrada: string | null, salida: string | null, extra: Partial<JornadaCalculada> = {}): JornadaCalculada {
  const m = (f: string, h: string | null) => (h === null ? null : inicioDia(f) + horaAMinutos(h));
  return {
    fecha, estado: "completa", entrada: m(fecha, entrada), salida: salida === null ? null : m(fecha, salida) ?? null,
    minutosTrabajados: 0, tardanza: 0, salidaTemprana: 0, alertas: salida === null && entrada !== null ? ["sin_salida"] : [],
    novedad: null, festivo: false, laboral: true,
    ordinariosDiurnos: 0, ordinariosNocturnos: 0, extrasDiurnas: 0, extrasNocturnas: 0, dominicalesDiurnos: 0, dominicalesNocturnos: 0,
    extrasDominicalesDiurnas: 0, extrasDominicalesNocturnas: 0,
    ...extra,
  } as JornadaCalculada;
}

describe("tablero del día", () => {
  const hoy = "2026-12-10";
  const ayer = "2026-12-09";

  it("a las 7:00, quien salió de un turno nocturno de ayer no cuenta como presente de hoy", () => {
    const ahora = inicioDia(hoy) + horaAMinutos("07:00");
    // Entró ayer a las 22:00 y salió hoy a las 06:00: la jornada es la de ayer.
    const dias = [jornada(ayer, "22:00", null, { salida: inicioDia(hoy) + horaAMinutos("06:00"), alertas: [] }), jornada(hoy, null, null)];
    const d = jornadaDelTablero(dias, nocturno, hoy, ahora)!;
    expect(d.fecha).toBe(ayer);
    expect(estadoTablero(d, nocturno, ahora)).toBe("salio");
    // A las 9:00 ya pasó el margen: se muestra el turno de hoy, que aún no empieza.
    const nueve = inicioDia(hoy) + horaAMinutos("09:00");
    const d2 = jornadaDelTablero(dias, nocturno, hoy, nueve)!;
    expect(d2.fecha).toBe(hoy);
    expect(estadoTablero(d2, nocturno, nueve)).toBe("pendiente");
  });

  it("el resumen cuenta presentes sobre quienes tienen turno", () => {
    const ahora = inicioDia(hoy) + horaAMinutos("09:00");
    const estados = [
      estadoTablero(jornada(hoy, "07:55", null), oficina, ahora),
      estadoTablero(jornada(hoy, null, null), oficina, ahora),
      estadoTablero(jornada(hoy, null, null, { laboral: false }), oficina, ahora),
      estadoTablero(jornada(hoy, null, null), nocturno, ahora),
    ];
    expect(estados).toEqual(["presente", "sinLlegar", "descanso", "pendiente"]);
    expect(resumenTablero(estados)).toEqual({ presentes: 1, conTurno: 3 });
  });
});
