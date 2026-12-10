import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { leerLibro, detectarEncabezado, procesarFilas, formatoDe, faltantes, leerEstado, erroresACsv } from "../../src/lib/asistencia/importar";
import { leerFechaHora, combinarFechaHora } from "../../src/lib/asistencia/importar/fechas";
import { generarDemo } from "../../src/lib/asistencia/seed";
import { instanteBogota } from "../../src/lib/asistencia/calculo/tiempo";

const fixture = (n: string) => new Uint8Array(readFileSync(join(__dirname, "fixtures", n)));
const demo = generarDemo("2026-12-04", 14);

describe("lectura de fechas", () => {
  it("lee texto dd/mm/aaaa con segundos en hora de Bogotá", () => {
    expect(leerFechaHora("02/12/2026 08:01:30")?.toISOString()).toBe("2026-12-02T13:01:30.000Z");
  });
  it("lee ISO y a. m. / p. m.", () => {
    expect(leerFechaHora("2026-12-02T17:05:00")?.getTime()).toBe(instanteBogota(2026, 12, 2, 17, 5).getTime());
    expect(leerFechaHora("02/12/2026 5:05 p. m.")?.getTime()).toBe(instanteBogota(2026, 12, 2, 17, 5).getTime());
    expect(leerFechaHora("02/12/2026 12:10 AM")?.getTime()).toBe(instanteBogota(2026, 12, 2, 0, 10).getTime());
  });
  it("detecta mm/dd cuando el día pasa de 12", () => {
    expect(leerFechaHora("12/25/2026 08:00")?.getTime()).toBe(instanteBogota(2026, 12, 25, 8).getTime());
  });
  it("lee números de serie de Excel", () => {
    // 46358 = 2026-12-02; 0,5 = 12:00.
    expect(leerFechaHora(46358.5)?.getTime()).toBe(instanteBogota(2026, 12, 2, 12).getTime());
    expect(combinarFechaHora(46358, 0.25)?.getTime()).toBe(instanteBogota(2026, 12, 2, 6).getTime());
  });
  it("rechaza fechas imposibles", () => {
    expect(leerFechaHora("31/02/2026 08:00")).toBeNull();
    expect(leerFechaHora("hola")).toBeNull();
  });
});

describe("estados del reloj", () => {
  it("interpreta C/In, C/Out y códigos", () => {
    expect(leerEstado("C/In")).toBe("entrada");
    expect(leerEstado("C/Out")).toBe("salida");
    expect(leerEstado("Salida descanso")).toBe("salida");
    expect(leerEstado("OverTime In")).toBe("entrada");
    expect(leerEstado("1")).toBe("salida");
    expect(leerEstado("")).toBe("desconocido");
  });
});

describe("importación de archivos ZKTeco", () => {
  it("reconoce el .xls con título y Fecha/Hora en texto", () => {
    const [hoja] = leerLibro(fixture("zkteco-marcaciones.xls"));
    const enc = detectarEncabezado(hoja.filas)!;
    expect(enc.fila).toBe(3);
    expect(formatoDe(enc.mapeo)).toBe("marcaciones");
    expect(faltantes(enc.mapeo)).toEqual([]);
    const r = procesarFilas(hoja.filas, enc.fila, enc.mapeo);
    expect(r.errores).toEqual([]);
    expect(r.marcaciones).toHaveLength(demo.marcaciones.length);
    expect(r.marcaciones[0].instante).toBe(demo.marcaciones[0].instante.getTime());
    expect(r.personas.length).toBe(new Set(demo.marcaciones.map((m) => m.codigoReloj)).size);
  });

  it("reconoce el .xlsx con fecha y hora separadas como celdas de Excel", () => {
    const [hoja] = leerLibro(fixture("zkteco-marcaciones.xlsx"));
    const enc = detectarEncabezado(hoja.filas)!;
    expect(enc.mapeo.codigo).toBe(1); // "ID de Usuario" gana sobre "No." (consecutivo)
    const r = procesarFilas(hoja.filas, enc.fila, enc.mapeo);
    expect(r.errores).toEqual([]);
    expect(r.marcaciones.map((m) => m.instante)).toEqual(demo.marcaciones.map((m) => m.instante.getTime()));
    expect(r.marcaciones.every((m) => m.tipo !== "desconocido")).toBe(true);
  });

  it("reconoce el .csv de primera y última marcación", () => {
    const [hoja] = leerLibro(fixture("primera-ultima.csv"));
    const enc = detectarEncabezado(hoja.filas)!;
    expect(formatoDe(enc.mapeo)).toBe("primera_ultima");
    const r = procesarFilas(hoja.filas, enc.fila, enc.mapeo);
    expect(r.errores).toEqual([]);
    expect(r.marcaciones.length).toBeGreaterThan(50);
    expect(r.marcaciones.filter((m) => m.tipo === "salida").length).toBeGreaterThan(40);
  });

  it("reporta errores por fila y duplicados dentro del archivo", () => {
    const filas = [
      ["AC-No.", "Nombre", "Fecha/Hora"],
      ["1", "Uno", "02/12/2026 08:00"],
      ["1", "Uno", "02/12/2026 08:00"],
      ["", "Sin código", "02/12/2026 08:00"],
      ["2", "Dos", "fecha mala"],
    ];
    const enc = detectarEncabezado(filas)!;
    const r = procesarFilas(filas, enc.fila, enc.mapeo);
    expect(r.marcaciones).toHaveLength(1);
    expect(r.duplicadas).toBe(1);
    expect(r.errores.map((e) => [e.fila, e.codigo])).toEqual([[4, "sin_codigo"], [5, "fecha_invalida"]]);
    const csv = erroresACsv(r.errores, ["Fila", "Error", "Valor"], (c) => c);
    expect(csv.split("\r\n")).toHaveLength(3);
  });

  it("formato AC-No., Name, Time, State en inglés", () => {
    const filas = [["AC-No.", "Name", "Time", "State"], ["5", "E", "2026-12-02 22:01:00", "C/In"]];
    const enc = detectarEncabezado(filas)!;
    expect(enc.mapeo.fechaHora).toBe(2);
    const r = procesarFilas(filas, enc.fila, enc.mapeo);
    expect(r.marcaciones[0]).toMatchObject({ codigo: "5", tipo: "entrada" });
  });

  it("no reconoce un archivo sin columnas conocidas", () => {
    expect(detectarEncabezado([["a", "b"], ["1", "2"]])).toBeNull();
  });
});

describe("codificación y seguridad del CSV", () => {
  it("lee CSV en UTF-8 sin BOM y en Windows-1252 con tildes correctas", () => {
    const texto = "ID de Usuario;Nombre;Fecha;Entrada;Salida\r\n8;Hugo Cárdenas Peña;02/12/2026;06:51;15:02\r\n";
    const utf8 = new TextEncoder().encode(texto);
    expect(leerLibro(utf8)[0].filas[1][1]).toBe("Hugo Cárdenas Peña");
    const win = Uint8Array.from(Buffer.from(texto, "latin1"));
    expect(leerLibro(win)[0].filas[1][1]).toBe("Hugo Cárdenas Peña");
  });

  it("neutraliza fórmulas en el CSV de errores", () => {
    const csv = erroresACsv([{ fila: 2, codigo: "sin_codigo", valor: "=HYPERLINK(\"x\")" }], ["F", "E", "V"], (c) => c);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
