import { describe, expect, it } from "vitest";
import { calcularPeriodo, totalizar, type HorarioCalculo } from "../../src/lib/asistencia/calculo/jornada";
import { instanteBogota } from "../../src/lib/asistencia/calculo/tiempo";
import { resolverParametros } from "../../src/lib/asistencia/calculo/parametros";
import { valorarPeriodo, horasMes } from "../../src/lib/asistencia/calculo/valores";

const oficina: HorarioCalculo = {
  horaEntrada: "08:00",
  horaSalida: "17:00",
  cruzaMedianoche: false,
  diasSemana: [1, 2, 3, 4, 5],
  minutosDescanso: 60,
  toleranciaMinutos: 5,
};
const nocturno: HorarioCalculo = { ...oficina, horaEntrada: "22:00", horaSalida: "06:00", cruzaMedianoche: true, minutosDescanso: 0 };

const m = (d: string, hh: number, mm = 0, tipo: "entrada" | "salida" | "desconocido" = "desconocido") => {
  const [y, mo, da] = d.split("-").map(Number);
  return { instante: instanteBogota(y, mo, da, hh, mm), tipo };
};

describe("cálculo de jornadas", () => {
  it("jornada diurna normal con almuerzo marcado", () => {
    // Miércoles 9 de diciembre de 2026.
    const [d] = calcularPeriodo({
      desde: "2026-12-09",
      hasta: "2026-12-09",
      horario: oficina,
      marcaciones: [m("2026-12-09", 8), m("2026-12-09", 12), m("2026-12-09", 13), m("2026-12-09", 17)],
    });
    expect(d.estado).toBe("completa");
    expect(d.minutosTrabajados).toBe(480);
    expect(d.ordinariosDiurnos).toBe(480);
    expect(d.extrasDiurnas).toBe(0);
    expect(d.tardanza).toBe(0);
  });

  it("descuenta el descanso si solo hay entrada y salida", () => {
    const [d] = calcularPeriodo({
      desde: "2026-12-09",
      hasta: "2026-12-09",
      horario: oficina,
      marcaciones: [m("2026-12-09", 8), m("2026-12-09", 17)],
    });
    expect(d.minutosTrabajados).toBe(480);
    expect(d.alertas).toContain("descanso_descontado");
  });

  it("cuenta extras diurnas y nocturnas desde las 19:00 (Ley 2466 de 2025)", () => {
    const [d] = calcularPeriodo({
      desde: "2026-12-09",
      hasta: "2026-12-09",
      horario: oficina,
      marcaciones: [m("2026-12-09", 8), m("2026-12-09", 12), m("2026-12-09", 13), m("2026-12-09", 20)],
    });
    // 8 h ordinarias (8 a 12 y 13 a 17), extras diurnas de 17 a 19 y nocturnas de 19 a 20.
    expect(d.ordinariosDiurnos).toBe(480);
    expect(d.extrasDiurnas).toBe(120);
    expect(d.extrasNocturnas).toBe(60);
    expect(d.alertas).toContain("extras_sobre_limite");
  });

  it("antes del 25 de diciembre de 2025 la noche empezaba a las 21:00", () => {
    const [d] = calcularPeriodo({
      desde: "2025-12-10",
      hasta: "2025-12-10",
      horario: oficina,
      marcaciones: [m("2025-12-10", 13), m("2025-12-10", 14), m("2025-12-10", 15), m("2025-12-10", 22)],
    });
    expect(d.minutosTrabajados).toBe(480);
    // 13 a 14 y 15 a 21 diurnas; 21 a 22 nocturna (con la regla de 2026 serían 3 h nocturnas).
    expect(d.ordinariosDiurnos).toBe(420);
    expect(d.ordinariosNocturnos).toBe(60);
  });

  it("turno nocturno que cruza la medianoche hacia un festivo", () => {
    // Lunes 7 de diciembre de 2026 a martes 8 (Inmaculada Concepción, festivo).
    const dias = calcularPeriodo({
      desde: "2026-12-07",
      hasta: "2026-12-08",
      horario: nocturno,
      marcaciones: [m("2026-12-07", 22), m("2026-12-08", 6)],
    });
    const [lunes, martes] = dias;
    expect(lunes.minutosTrabajados).toBe(480);
    expect(lunes.ordinariosNocturnos).toBe(120); // 22:00 a 24:00 del lunes
    expect(lunes.dominicalesNocturnos).toBe(360); // 00:00 a 06:00 del festivo
    expect(martes.estado).toBe("festivo");
  });

  it("detecta tardanza, salida temprana y ausencia", () => {
    const dias = calcularPeriodo({
      desde: "2026-12-09",
      hasta: "2026-12-10",
      horario: oficina,
      marcaciones: [m("2026-12-09", 8, 20), m("2026-12-09", 12), m("2026-12-09", 13), m("2026-12-09", 16, 30)],
    });
    expect(dias[0].tardanza).toBe(20);
    expect(dias[0].salidaTemprana).toBe(30);
    expect(dias[1].estado).toBe("ausente");
  });

  it("respeta la tolerancia de llegada", () => {
    const [d] = calcularPeriodo({
      desde: "2026-12-09",
      hasta: "2026-12-09",
      horario: oficina,
      marcaciones: [m("2026-12-09", 8, 4), m("2026-12-09", 17)],
    });
    expect(d.tardanza).toBe(0);
  });

  it("una novedad aprobada reemplaza la ausencia", () => {
    const [d] = calcularPeriodo({
      desde: "2026-12-10",
      hasta: "2026-12-10",
      horario: oficina,
      marcaciones: [],
      novedades: [{ desde: "2026-12-10", hasta: "2026-12-11", tipo: "incapacidad", estado: "aprobada" }],
    });
    expect(d.estado).toBe("novedad");
    expect(d.novedad).toBe("incapacidad");
  });

  it("una novedad pendiente no cuenta", () => {
    const [d] = calcularPeriodo({
      desde: "2026-12-10",
      hasta: "2026-12-10",
      horario: oficina,
      marcaciones: [],
      novedades: [{ desde: "2026-12-10", hasta: "2026-12-10", tipo: "permiso", estado: "pendiente" }],
    });
    expect(d.estado).toBe("ausente");
  });

  it("trabajo en domingo es dominical", () => {
    const [d] = calcularPeriodo({
      desde: "2026-12-13",
      hasta: "2026-12-13",
      horario: oficina,
      marcaciones: [m("2026-12-13", 9), m("2026-12-13", 13)],
    });
    expect(d.dominicalesDiurnos).toBe(240);
    expect(d.laboral).toBe(false);
  });

  it("marca la jornada incompleta si falta la salida", () => {
    const [d] = calcularPeriodo({
      desde: "2026-12-09",
      hasta: "2026-12-09",
      horario: oficina,
      marcaciones: [m("2026-12-09", 8)],
    });
    expect(d.estado).toBe("incompleta");
    expect(d.alertas).toContain("sin_salida");
    expect(d.minutosTrabajados).toBe(0);
  });

  it("pasa a extras lo que exceda la jornada semanal de 42 h", () => {
    // Semana del lunes 30 nov al domingo 6 dic 2026, cinco días de 9 h ordinarias sin descanso: 45 h.
    const largo: HorarioCalculo = { ...oficina, horaEntrada: "07:00", horaSalida: "16:00", minutosDescanso: 0 };
    const marcaciones = ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"].flatMap((d) => [
      m(d, 7),
      m(d, 16),
    ]);
    const dias = calcularPeriodo({ desde: "2026-11-30", hasta: "2026-12-06", horario: largo, marcaciones });
    const t = totalizar(dias);
    expect(t.ordinariosDiurnos).toBe(42 * 60);
    expect(t.extrasDiurnas).toBe(3 * 60);
    expect(dias[4].alertas).toContain("ajuste_semanal");
  });

  it("estima valores de apoyo con el salario", () => {
    const params = resolverParametros();
    expect(horasMes(params("2026-12-09"))).toBe(210);
    const dias = calcularPeriodo({
      desde: "2026-12-09",
      hasta: "2026-12-09",
      horario: oficina,
      marcaciones: [m("2026-12-09", 8), m("2026-12-09", 12), m("2026-12-09", 13), m("2026-12-09", 18)],
    });
    // 1 h extra diurna con salario de 2.100.000: valor hora 10.000 x 1,25.
    expect(valorarPeriodo(dias, 2_100_000, params).total).toBe(12_500);
  });
});
