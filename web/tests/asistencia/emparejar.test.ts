import { describe, expect, it } from "vitest";
import { emparejar } from "../../src/lib/asistencia/calculo/emparejar";

const h = (dia: number, hh: number, mm = 0) => dia * 1440 + hh * 60 + mm;

describe("emparejar marcaciones", () => {
  it("alterna entradas y salidas sin tipo", () => {
    const r = emparejar([h(0, 8), h(0, 12), h(0, 13), h(0, 17)].map((min) => ({ min, tipo: "desconocido" as const })));
    expect(r.intervalos).toEqual([{ ini: h(0, 8), fin: h(0, 12) }, { ini: h(0, 13), fin: h(0, 17) }]);
    expect(r.sueltas).toEqual([]);
  });

  it("descarta dobles toques", () => {
    const r = emparejar([h(0, 8), h(0, 8, 1), h(0, 17)].map((min) => ({ min, tipo: "desconocido" as const })));
    expect(r.duplicadas).toEqual([h(0, 8, 1)]);
    expect(r.intervalos).toEqual([{ ini: h(0, 8), fin: h(0, 17) }]);
  });

  it("marca entrada sin salida cuando el número es impar", () => {
    const r = emparejar([h(0, 8), h(0, 17), h(1, 8)].map((min) => ({ min, tipo: "desconocido" as const })));
    expect(r.intervalos).toHaveLength(1);
    expect(r.sueltas).toEqual([{ min: h(1, 8), motivo: "sin_salida" }]);
  });

  it("respeta los tipos explícitos del reloj", () => {
    const r = emparejar([
      { min: h(0, 8), tipo: "entrada" },
      { min: h(1, 8), tipo: "entrada" },
      { min: h(1, 17), tipo: "salida" },
      { min: h(1, 18), tipo: "salida" },
    ]);
    expect(r.intervalos).toEqual([{ ini: h(1, 8), fin: h(1, 17) }]);
    expect(r.sueltas).toEqual([{ min: h(0, 8), motivo: "sin_salida" }, { min: h(1, 18), motivo: "sin_entrada" }]);
  });

  it("empareja turnos que cruzan la medianoche", () => {
    const r = emparejar([h(0, 22), h(1, 6)].map((min) => ({ min, tipo: "desconocido" as const })));
    expect(r.intervalos).toEqual([{ ini: h(0, 22), fin: h(1, 6) }]);
  });

  it("no empareja si se supera el turno máximo", () => {
    const r = emparejar([h(0, 8), h(1, 9)].map((min) => ({ min, tipo: "desconocido" as const })));
    expect(r.intervalos).toEqual([]);
    expect(r.sueltas.map((s) => s.motivo)).toEqual(["sin_salida", "sin_salida"]);
  });
});
