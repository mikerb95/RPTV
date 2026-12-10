import * as XLSX from "xlsx";

/**
 * Lee .xls, .xlsx y .csv con SheetJS. Se lee con `raw: true` para que SheetJS no adivine fechas en los CSV
 * (lo haría en formato de Estados Unidos); las fechas de Excel llegan como número de serie y se interpretan
 * en America/Bogota en fechas.ts.
 */
export type Hoja = { nombre: string; filas: unknown[][] };

/** .xlsx empieza por "PK" (zip) y .xls por D0 CF 11 E0 (OLE). Lo demás se trata como texto (CSV). */
function esBinario(b: Uint8Array): boolean {
  return (b[0] === 0x50 && b[1] === 0x4b) || (b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0);
}

/**
 * Los CSV de los relojes llegan en UTF-8 (con o sin BOM) o en Windows-1252. Se decodifican aquí porque
 * SheetJS, sin BOM, asume Latin-1 y daña las tildes ("Cárdenas" quedaría "CÃ¡rdenas").
 */
export function decodificarTexto(b: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b).replace(/^\uFEFF/, "");
  } catch {
    return new TextDecoder("windows-1252").decode(b);
  }
}

export function leerLibro(datos: ArrayBuffer | Uint8Array): Hoja[] {
  const bytes = datos instanceof Uint8Array ? datos : new Uint8Array(datos);
  const libro = esBinario(bytes)
    ? XLSX.read(bytes, { type: "array", raw: true, cellDates: false, dense: true })
    : XLSX.read(decodificarTexto(bytes), { type: "string", raw: true, cellDates: false, dense: true });
  return libro.SheetNames.map((nombre) => ({
    nombre,
    filas: XLSX.utils.sheet_to_json<unknown[]>(libro.Sheets[nombre], { header: 1, raw: true, defval: null, blankrows: true }),
  }));
}

/** SHA-256 en hexadecimal (funciona en el navegador y en Node 20). */
export async function hashArchivo(datos: ArrayBuffer): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", datos);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
