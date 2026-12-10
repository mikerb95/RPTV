import { describe, expect, it } from "vitest";
import { domingoDePascua, festivosDeColombia, conjuntoFestivos } from "../../src/lib/asistencia/calculo/festivos";

describe("festivos de Colombia", () => {
  it("calcula el domingo de Pascua", () => {
    expect(domingoDePascua(2024)).toBe("2024-03-31");
    expect(domingoDePascua(2025)).toBe("2025-04-20");
    expect(domingoDePascua(2026)).toBe("2026-04-05");
    expect(domingoDePascua(2027)).toBe("2027-03-28");
  });

  it("lista los 18 festivos de 2026 con traslados de la Ley Emiliani", () => {
    expect(festivosDeColombia(2026).map((f) => f.fecha)).toEqual([
      "2026-01-01", "2026-01-12", "2026-03-23", "2026-04-02", "2026-04-03", "2026-05-01",
      "2026-05-18", "2026-06-08", "2026-06-15", "2026-06-29", "2026-07-20", "2026-08-07",
      "2026-08-17", "2026-10-12", "2026-11-02", "2026-11-16", "2026-12-08", "2026-12-25",
    ]);
  });

  it("no traslada un festivo que ya cae en lunes", () => {
    const f = festivosDeColombia(2026).find((x) => x.clave === "san_pedro");
    expect(f?.fecha).toBe("2026-06-29");
  });

  it("aplica ajustes manuales", () => {
    const s = conjuntoFestivos([2026], { adicionales: ["2026-02-10"], excluidos: ["2026-01-12"] });
    expect(s.has("2026-02-10")).toBe(true);
    expect(s.has("2026-01-12")).toBe(false);
  });
});
