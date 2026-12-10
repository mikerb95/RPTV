import { describe, expect, it } from "vitest";
import { parametrosEn, combinarVigencias } from "../../src/lib/asistencia/calculo/parametros";

describe("parámetros legales por vigencia", () => {
  it("reduce la jornada semanal según la Ley 2101 de 2021", () => {
    expect(parametrosEn("2023-07-14").jornadaSemanalHoras).toBe(48);
    expect(parametrosEn("2023-07-15").jornadaSemanalHoras).toBe(47);
    expect(parametrosEn("2024-07-15").jornadaSemanalHoras).toBe(46);
    expect(parametrosEn("2025-07-15").jornadaSemanalHoras).toBe(44);
    expect(parametrosEn("2026-07-14").jornadaSemanalHoras).toBe(44);
    expect(parametrosEn("2026-07-15").jornadaSemanalHoras).toBe(42);
  });

  it("mueve el inicio nocturno a las 19:00 desde el 25 de diciembre de 2025", () => {
    expect(parametrosEn("2025-12-24").inicioNocturno).toBe(21 * 60);
    expect(parametrosEn("2025-12-25").inicioNocturno).toBe(19 * 60);
  });

  it("sube el recargo dominical por etapas", () => {
    expect(parametrosEn("2025-06-30").recargoDominical).toBe(0.75);
    expect(parametrosEn("2025-07-01").recargoDominical).toBe(0.8);
    expect(parametrosEn("2026-07-01").recargoDominical).toBe(0.9);
    expect(parametrosEn("2027-07-01").recargoDominical).toBe(1);
  });

  it("mantiene recargos de extras y nocturno", () => {
    const p = parametrosEn("2026-12-09");
    expect([p.recargoNocturno, p.extraDiurna, p.extraNocturna]).toEqual([0.35, 0.25, 0.75]);
  });

  it("permite reemplazar un valor desde la base", () => {
    const v = combinarVigencias([{ clave: "jornadaSemanalHoras", valor: 40, desde: "2026-08-01", fuente: "Pacto interno" }]);
    expect(parametrosEn("2026-07-20", v).jornadaSemanalHoras).toBe(42);
    expect(parametrosEn("2026-08-01", v).jornadaSemanalHoras).toBe(40);
  });
});
