import { combinarFechaHora, leerFechaHora, type OrdenFecha } from "./fechas";
import { formatoDe, normalizar, type Mapeo } from "./columnas";
import type { TipoMarca } from "../calculo/emparejar";

export type MarcacionLeida = {
  fila: number;
  codigo: string;
  nombre: string | null;
  /** Milisegundos desde la época (UTC). */
  instante: number;
  tipo: TipoMarca;
  dispositivo: string | null;
};

export type CodigoError = "sin_codigo" | "fecha_invalida" | "fila_vacia" | "duplicada_archivo" | "sin_marcaciones";
export type ErrorFila = { fila: number; codigo: CodigoError; valor: string };

export type ResultadoLectura = {
  formato: ReturnType<typeof formatoDe>;
  marcaciones: MarcacionLeida[];
  errores: ErrorFila[];
  duplicadas: number;
  filasLeidas: number;
  desde: number | null;
  hasta: number | null;
  personas: { codigo: string; nombre: string | null; marcaciones: number }[];
};

/** Estado del reloj: C/In, C/Out, Entrada, Salida, Break Out, OverTime In, 0 a 5. */
export function leerEstado(valor: unknown): TipoMarca {
  const n = normalizar(valor);
  if (!n) return "desconocido";
  if (["0", "3", "4"].includes(n)) return "entrada";
  if (["1", "2", "5"].includes(n)) return "salida";
  if (/(^| )(out|salida|sale)( |$)/.test(n) || n.includes("salida") || n.endsWith("out")) return "salida";
  if (/(^| )(in|entrada|regreso|ingreso)( |$)/.test(n) || n.includes("entrada") || n.endsWith("in")) return "entrada";
  return "desconocido";
}

const texto = (v: unknown) => {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(v);
  return String(v).trim();
};

/**
 * Convierte las filas de la hoja en marcaciones, con errores por fila (número de fila de Excel, base 1).
 */
export function procesarFilas(filas: unknown[][], encabezado: number, mapeo: Mapeo, orden: OrdenFecha = "dmy"): ResultadoLectura {
  const formato = formatoDe(mapeo);
  const marcaciones: MarcacionLeida[] = [];
  const errores: ErrorFila[] = [];
  const vistas = new Set<string>();
  let duplicadas = 0;
  let filasLeidas = 0;
  const col = (fila: unknown[], c: number | undefined) => (c === undefined ? null : (fila[c] ?? null));

  for (let i = encabezado + 1; i < filas.length; i++) {
    const fila = filas[i] ?? [];
    const numFila = i + 1;
    if (fila.every((c) => texto(c) === "")) continue;
    filasLeidas++;
    const codigo = texto(col(fila, mapeo.codigo)) || texto(col(fila, mapeo.documento));
    if (!codigo) {
      errores.push({ fila: numFila, codigo: "sin_codigo", valor: fila.map(texto).join(" | ").slice(0, 120) });
      continue;
    }
    const nombre = texto(col(fila, mapeo.nombre)) || null;
    const dispositivo = texto(col(fila, mapeo.dispositivo)) || null;

    const candidatas: { valor: unknown; instante: Date | null; tipo: TipoMarca }[] = [];
    if (formato === "primera_ultima") {
      const fecha = col(fila, mapeo.fecha);
      for (const [campo, tipo] of [["entrada", "entrada"], ["salida", "salida"]] as const) {
        const v = col(fila, mapeo[campo]);
        if (texto(v) === "" || texto(v) === "-") continue;
        candidatas.push({ valor: v, instante: combinarFechaHora(fecha, v, orden) ?? leerFechaHora(v, orden), tipo });
      }
      if (candidatas.length === 0) {
        errores.push({ fila: numFila, codigo: "sin_marcaciones", valor: codigo });
        continue;
      }
      // Turno nocturno en una sola fila (entrada 22:00, salida 06:00): la salida es del día siguiente.
      const [ent, sal] = candidatas;
      if (candidatas.length === 2 && ent.instante && sal.instante && sal.instante.getTime() < ent.instante.getTime()) {
        sal.instante = new Date(sal.instante.getTime() + 86_400_000);
      }
    } else {
      const tipo = leerEstado(col(fila, mapeo.estado));
      if (mapeo.fechaHora !== undefined) {
        const v = col(fila, mapeo.fechaHora);
        candidatas.push({ valor: v, instante: leerFechaHora(v, orden), tipo });
      } else {
        const f = col(fila, mapeo.fecha);
        const h = col(fila, mapeo.hora);
        candidatas.push({ valor: `${texto(f)} ${texto(h)}`, instante: combinarFechaHora(f, h, orden), tipo });
      }
    }

    for (const c of candidatas) {
      if (!c.instante) {
        errores.push({ fila: numFila, codigo: "fecha_invalida", valor: texto(c.valor) });
        continue;
      }
      const ms = c.instante.getTime();
      const clave = `${codigo}|${ms}`;
      if (vistas.has(clave)) {
        duplicadas++;
        continue;
      }
      vistas.add(clave);
      marcaciones.push({ fila: numFila, codigo, nombre, instante: ms, tipo: c.tipo, dispositivo });
    }
  }

  marcaciones.sort((a, b) => a.instante - b.instante);
  const personas = new Map<string, { codigo: string; nombre: string | null; marcaciones: number }>();
  for (const m of marcaciones) {
    const p = personas.get(m.codigo) ?? { codigo: m.codigo, nombre: m.nombre, marcaciones: 0 };
    p.marcaciones++;
    if (!p.nombre && m.nombre) p.nombre = m.nombre;
    personas.set(m.codigo, p);
  }
  return {
    formato,
    marcaciones,
    errores,
    duplicadas,
    filasLeidas,
    desde: marcaciones[0]?.instante ?? null,
    hasta: marcaciones[marcaciones.length - 1]?.instante ?? null,
    personas: [...personas.values()].sort((a, b) => a.codigo.localeCompare(b.codigo, "es", { numeric: true })),
  };
}

/** CSV de errores por fila para descargar (separador ";" para que Excel en español lo abra bien). */
export function erroresACsv(errores: ErrorFila[], encabezados: [string, string, string], traducir: (c: CodigoError) => string): string {
  // Un valor que empieza por = + - @ se abriría como fórmula en Excel: se antepone un apóstrofo.
  const esc = (s: string) => `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  const lineas = [encabezados.map(esc).join(";"), ...errores.map((e) => [String(e.fila), esc(traducir(e.codigo)), esc(e.valor)].join(";"))];
  return "﻿" + lineas.join("\r\n");
}
