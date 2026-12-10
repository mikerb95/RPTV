import * as XLSX from "xlsx";

/**
 * Lee .xls, .xlsx y .csv con SheetJS. Se lee con `raw: true` para que SheetJS no adivine fechas en los CSV
 * (lo haría en formato de Estados Unidos); las fechas de Excel llegan como número de serie y se interpretan
 * en America/Bogota en fechas.ts.
 */
export type Hoja = { nombre: string; filas: unknown[][] };

export function leerLibro(datos: ArrayBuffer | Uint8Array): Hoja[] {
  const libro = XLSX.read(datos, { type: "array", raw: true, cellDates: false, dense: true });
  return libro.SheetNames.map((nombre) => ({
    nombre,
    filas: XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets[nombre], { header: 1, raw: true, defval: null, blankrows: false }),
  }));
}

/** SHA-256 en hexadecimal (funciona en el navegador y en Node 20). */
export async function hashArchivo(datos: ArrayBuffer): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", datos);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
