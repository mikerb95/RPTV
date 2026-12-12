import { describe, expect, it } from "vitest";
import { calcularPeriodo, corteJornada, tieneInconsistencias, totalizar, type HorarioCalculo } from "../../src/lib/asistencia/calculo/jornada";
import { emparejar } from "../../src/lib/asistencia/calculo/emparejar";
import { horaAMinutos, inicioDia, instanteBogota } from "../../src/lib/asistencia/calculo/tiempo";
import { procesarFilas } from "../../src/lib/asistencia/importar";
import { jornadaCerrada } from "../../src/lib/asistencia/tablero";

/** Casos que encontró la auditoría del 12 dic 2026. */
const oficina: HorarioCalculo = { horaEntrada: "08:00", horaSalida: "17:00", cruzaMedianoche: false, diasSemana: [1, 2, 3, 4, 5], minutosDescanso: 60, toleranciaMinutos: 10 };
const nocturno: HorarioCalculo = { ...oficina, horaEntrada: "22:00", horaSalida: "06:00", cruzaMedianoche: true, minutosDescanso: 0, diasSemana: [1, 2, 3, 4, 5, 6] };

const m = (dia: number, hh: number, mm = 0) => ({ instante: instanteBogota(2026, 12, dia, hh, mm), tipo: "desconocido" as const });
const enMin = (fecha: string, hhmm: string) => inicioDia(fecha) + horaAMinutos(hhmm);

describe("corte de jornada", () => {
  it("queda antes de la hora de entrada", () => {
    expect(corteJornada(oficina)).toBe(5 * 60);
    expect(corteJornada(nocturno)).toBe(19 * 60);
    expect(corteJornada(null)).toBeNull();
  });

  it("una marca olvidada no corre los pares del resto de la semana", () => {
    // Lunes 7 dic: 08, 12, 17 (falta el regreso del almuerzo). Martes a jueves: cuatro marcas normales.
    const marcas = [m(7, 8), m(7, 12), m(7, 17), ...[8, 9, 10].flatMap((d) => [m(d, 8), m(d, 12), m(d, 13), m(d, 17)])];
    const dias = calcularPeriodo({ desde: "2026-12-07", hasta: "2026-12-10", marcaciones: marcas, horario: oficina });
    const [lun, mar, mie, jue] = dias;
    expect(lun.estado).toBe("incompleta");
    expect(lun.minutosTrabajados).toBe(240);
    expect(lun.alertas).toContain("sin_salida");
    // El 8 de diciembre es festivo: sus horas van como festivas, sin extras inventadas.
    expect(mar.minutosTrabajados).toBe(480);
    expect(mar.dominicalesDiurnos).toBe(480);
    for (const d of [mie, jue]) {
      expect(d.estado).toBe("completa");
      expect(d.minutosTrabajados).toBe(480);
      expect(d.extrasDiurnas + d.extrasNocturnas).toBe(0);
    }
  });

  it("no parte un turno nocturno ni las horas extra de la noche", () => {
    const dias = calcularPeriodo({ desde: "2026-12-07", hasta: "2026-12-08", marcaciones: [m(7, 22), m(8, 6), m(8, 22), m(9, 7, 30)], horario: nocturno });
    expect(dias.map((d) => d.minutosTrabajados)).toEqual([480, 570]);
  });

  it("las marcas con tipo explícito no se ven afectadas", () => {
    const corte = corteJornada(oficina);
    const r = emparejar(
      [
        { min: enMin("2026-12-09", "08:00"), tipo: "entrada" },
        { min: enMin("2026-12-10", "06:00"), tipo: "salida" },
      ],
      { corteMin: corte, turnoMaxHoras: 24 },
    );
    expect(r.intervalos).toHaveLength(1);
  });
});

describe("jornadas terminadas", () => {
  const dia = (fecha: string) => calcularPeriodo({ desde: fecha, hasta: fecha, marcaciones: [], horario: oficina })[0];

  it("un día futuro o un turno en curso no cuentan como ausencia", () => {
    const ahora = enMin("2026-12-14", "10:00");
    const futuros = calcularPeriodo({ desde: "2026-12-14", hasta: "2026-12-18", marcaciones: [], horario: oficina });
    expect(totalizar(futuros.filter((d) => jornadaCerrada(d, oficina, ahora))).ausencias).toBe(0);
  });

  it("el día de hoy cuenta cuando termina el turno, con 2 h de margen", () => {
    const hoy = dia("2026-12-14");
    expect(jornadaCerrada(hoy, oficina, enMin("2026-12-14", "18:59"))).toBe(false);
    expect(jornadaCerrada(hoy, oficina, enMin("2026-12-14", "19:00"))).toBe(true);
    expect(jornadaCerrada(dia("2026-12-11"), oficina, enMin("2026-12-14", "08:00"))).toBe(true);
  });

  it("sin horario, el día cuenta cuando termina", () => {
    const d = calcularPeriodo({ desde: "2026-12-14", hasta: "2026-12-14", marcaciones: [], horario: null })[0];
    expect(jornadaCerrada(d, null, enMin("2026-12-14", "23:59"))).toBe(false);
    expect(jornadaCerrada(d, null, enMin("2026-12-15", "00:00"))).toBe(true);
  });

  it("una jornada normal no es una inconsistencia", () => {
    const [d] = calcularPeriodo({ desde: "2026-12-09", hasta: "2026-12-09", marcaciones: [m(9, 8), m(9, 17)], horario: oficina });
    expect(d.alertas).toContain("descanso_descontado");
    expect(tieneInconsistencias(d)).toBe(false);
    expect(tieneInconsistencias(dia("2026-12-09"))).toBe(true); // ausencia
  });
});

describe("reporte de primera y última marcación", () => {
  it("un turno nocturno en una sola fila termina al día siguiente", () => {
    const filas = [
      ["AC-No.", "Nombre", "Fecha", "Entrada", "Salida"],
      ["5", "Ana", "11/12/2026", "22:00", "06:00"],
      ["5", "Ana", "14/12/2026", "08:00", "17:00"],
    ];
    const r = procesarFilas(filas, 0, { codigo: 0, nombre: 1, fecha: 2, entrada: 3, salida: 4 });
    expect(r.marcaciones.map((x) => [x.instante, x.tipo])).toEqual([
      [instanteBogota(2026, 12, 11, 22).getTime(), "entrada"],
      [instanteBogota(2026, 12, 12, 6).getTime(), "salida"],
      [instanteBogota(2026, 12, 14, 8).getTime(), "entrada"],
      [instanteBogota(2026, 12, 14, 17).getTime(), "salida"],
    ]);
    const [vie] = calcularPeriodo({
      desde: "2026-12-11",
      hasta: "2026-12-11",
      marcaciones: r.marcaciones.slice(0, 2).map((x) => ({ instante: new Date(x.instante), tipo: x.tipo })),
      horario: nocturno,
    });
    expect(vie.estado).toBe("completa");
    expect(vie.minutosTrabajados).toBe(480);
  });
});
