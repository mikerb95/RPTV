/**
 * Genera los archivos de ejemplo con formato de reloj ZKTeco a partir de los datos demo (personas ficticias).
 *   pnpm exec tsx tests/asistencia/fixtures/generar.ts
 */
import * as XLSX from "xlsx";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { generarDemo } from "../../../src/lib/asistencia/seed";
import { fechaLocal, minutosLocales, minutosAHora } from "../../../src/lib/asistencia/calculo/tiempo";

const dir = join(process.cwd(), "tests/asistencia/fixtures");
const demo = generarDemo("2026-12-04", 14);
const nombre = (codigo: string) => demo.empleados.find((e) => e.codigoReloj === codigo)!.nombre;
const dmy = (f: string) => `${f.slice(8, 10)}/${f.slice(5, 7)}/${f.slice(0, 4)}`;
const seg = (d: Date) => String(new Date(d.getTime()).getUTCSeconds()).padStart(2, "0");

// 1) .xls clásico: título arriba, "AC-No.", "Fecha/Hora" en texto, "Estado" C/In y C/Out.
const filas1: unknown[][] = [["Reporte de marcaciones"], ["Desde 21/11/2026 hasta 04/12/2026"], [], ["AC-No.", "Nombre", "Fecha/Hora", "Estado", "Dispositivo"]];
for (const m of demo.marcaciones) {
  filas1.push([m.codigoReloj, nombre(m.codigoReloj), `${dmy(fechaLocal(m.instante))} ${minutosAHora(minutosLocales(m.instante))}:${seg(m.instante)}`, m.tipo === "entrada" ? "C/In" : "C/Out", m.dispositivo]);
}
const l1 = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(l1, XLSX.utils.aoa_to_sheet(filas1), "Marcaciones");
writeFileSync(join(dir, "zkteco-marcaciones.xls"), XLSX.write(l1, { type: "buffer", bookType: "biff8" }));

// 2) .xlsx con fecha y hora en columnas separadas, celdas de fecha reales (número de serie de Excel).
const serie = (d: Date) => (d.getTime() - 5 * 3600_000) / 86_400_000 + 25569;
const filas2: unknown[][] = [["No.", "ID de Usuario", "Nombre", "Fecha", "Hora", "Estado", "Dispositivo"]];
demo.marcaciones.forEach((m, i) => {
  const s = serie(m.instante);
  filas2.push([i + 1, m.codigoReloj, nombre(m.codigoReloj), Math.floor(s), s % 1, m.tipo === "entrada" ? "Entrada" : "Salida", m.dispositivo]);
});
const h2 = XLSX.utils.aoa_to_sheet(filas2);
for (let r = 1; r < filas2.length; r++) {
  h2[XLSX.utils.encode_cell({ r, c: 3 })].z = "dd/mm/yyyy";
  h2[XLSX.utils.encode_cell({ r, c: 4 })].z = "hh:mm:ss";
}
const l2 = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(l2, h2, "Hoja1");
writeFileSync(join(dir, "zkteco-marcaciones.xlsx"), XLSX.write(l2, { type: "buffer", bookType: "xlsx" }));

// 3) .csv de primera y última marcación por día.
const porDia = new Map<string, { codigo: string; fecha: string; min: number[] }>();
for (const m of demo.marcaciones) {
  const f = fechaLocal(m.instante);
  const k = `${m.codigoReloj}|${f}`;
  const v = porDia.get(k) ?? { codigo: m.codigoReloj, fecha: f, min: [] };
  v.min.push(minutosLocales(m.instante));
  porDia.set(k, v);
}
const lineas = ["ID de Usuario;Nombre;Fecha;Entrada;Salida"];
for (const v of porDia.values()) {
  const a = Math.min(...v.min);
  const b = Math.max(...v.min);
  lineas.push([v.codigo, nombre(v.codigo), dmy(v.fecha), minutosAHora(a), v.min.length > 1 ? minutosAHora(b) : ""].join(";"));
}
writeFileSync(join(dir, "primera-ultima.csv"), lineas.join("\r\n") + "\r\n");
console.log(`Listo: ${demo.marcaciones.length} marcaciones.`);
