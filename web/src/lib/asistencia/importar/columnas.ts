/**
 * Reconocimiento de columnas de los archivos que exportan los relojes biométricos (ZKTeco y similares).
 *
 * Formatos que se reconocen:
 * - "marcaciones": una fila por marcación. Columnas típicas de ZKTeco: "No.", "AC-No.", "ID de Usuario",
 *   "Nombre", "Fecha/Hora" (o "Fecha" y "Hora" separadas, o "Time"), "Estado" (C/In, C/Out), "Dispositivo".
 * - "primera_ultima": reporte diario con la primera y la última marcación por persona ("Entrada"/"Salida",
 *   "Clock In"/"Clock Out", "Primera marcación"/"Última marcación").
 */

export type Campo =
  | "codigo"
  | "nombre"
  | "documento"
  | "departamento"
  | "fechaHora"
  | "fecha"
  | "hora"
  | "estado"
  | "dispositivo"
  | "entrada"
  | "salida";

export const CAMPOS: Campo[] = ["codigo", "nombre", "documento", "departamento", "fechaHora", "fecha", "hora", "estado", "dispositivo", "entrada", "salida"];

export type Mapeo = Partial<Record<Campo, number>>;
export type Formato = "marcaciones" | "primera_ultima";

/** Minúsculas, sin tildes ni signos: "AC-No." queda "ac no"; "Fecha/Hora" queda "fecha hora". */
export function normalizar(texto: unknown): string {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const ALIAS: Record<Campo, string[]> = {
  // Orden = prioridad: "No." suele ser solo un consecutivo cuando también viene "ID de Usuario".
  codigo: ["ac no", "acno", "en no", "enno", "id de usuario", "id usuario", "user id", "userid", "codigo reloj", "no de usuario", "no empleado", "id empleado", "employee id", "personnel id", "pin", "codigo", "cod", "numero", "id", "no"],
  nombre: ["nombre", "name", "nombre completo", "empleado", "employee", "nombres", "usuario", "user name", "full name"],
  documento: ["documento", "cedula", "cc", "identificacion", "no documento", "numero de documento", "id card"],
  departamento: ["departamento", "department", "dept", "area", "seccion"],
  fechaHora: ["fecha hora", "fecha y hora", "datetime", "date time", "hora de marcacion", "checktime", "check time", "marcacion", "registro", "fecha hora de marcacion", "punch time", "timestamp"],
  fecha: ["fecha", "date", "dia", "day"],
  hora: ["hora", "time"],
  estado: ["estado", "state", "status", "tipo", "check type", "checktype", "tipo de marcacion", "evento", "punch state", "att state"],
  dispositivo: ["dispositivo", "device", "terminal", "maquina", "machine", "sn", "device name", "nombre del dispositivo", "reloj", "equipo"],
  entrada: ["entrada", "hora entrada", "hora de entrada", "primera marcacion", "primera", "clock in", "check in", "in", "primer registro"],
  salida: ["salida", "hora salida", "hora de salida", "ultima marcacion", "ultima", "clock out", "check out", "out", "ultimo registro"],
};

const INDICE = new Map<string, { campo: Campo; prioridad: number }>();
for (const c of CAMPOS) ALIAS[c].forEach((a, i) => INDICE.set(a, { campo: c, prioridad: i }));

export function campoDeEncabezado(celda: unknown): Campo | null {
  return INDICE.get(normalizar(celda))?.campo ?? null;
}

/** Busca la fila de encabezados en las primeras 20 filas (los reportes suelen traer un título arriba). */
export function detectarEncabezado(filas: unknown[][]): { fila: number; mapeo: Mapeo } | null {
  let mejor: { fila: number; mapeo: Mapeo; puntaje: number } | null = null;
  for (let i = 0; i < Math.min(filas.length, 20); i++) {
    const mapeo: Mapeo = {};
    const prioridad: Partial<Record<Campo, number>> = {};
    let puntaje = 0;
    (filas[i] ?? []).forEach((celda, col) => {
      const hit = INDICE.get(normalizar(celda));
      if (!hit) return;
      const { campo, prioridad: p } = hit;
      if (mapeo[campo] === undefined) puntaje++;
      if (mapeo[campo] === undefined || p < prioridad[campo]!) {
        mapeo[campo] = col;
        prioridad[campo] = p;
      }
    });
    if (puntaje >= 2 && (mapeo.codigo !== undefined || mapeo.nombre !== undefined) && (!mejor || puntaje > mejor.puntaje)) {
      mejor = { fila: i, mapeo, puntaje };
    }
  }
  if (!mejor) return null;
  return { fila: mejor.fila, mapeo: ajustarMapeo(mejor.mapeo) };
}

/** "Time" sin columna de fecha es la fecha y hora completa (formato AC-No., Name, Time, State de ZKTeco). */
export function ajustarMapeo(m: Mapeo): Mapeo {
  const out = { ...m };
  if (out.fechaHora === undefined && out.fecha === undefined && out.hora !== undefined) {
    out.fechaHora = out.hora;
    delete out.hora;
  }
  return out;
}

export function formatoDe(m: Mapeo): Formato {
  return m.fechaHora === undefined && (m.entrada !== undefined || m.salida !== undefined) ? "primera_ultima" : "marcaciones";
}

/** Qué falta para poder importar con este mapeo (claves de error, se traducen en la interfaz). */
export function faltantes(m: Mapeo): ("codigo" | "fecha" | "hora")[] {
  const f: ("codigo" | "fecha" | "hora")[] = [];
  if (m.codigo === undefined && m.documento === undefined) f.push("codigo");
  if (formatoDe(m) === "primera_ultima") {
    if (m.fecha === undefined) f.push("fecha");
  } else if (m.fechaHora === undefined) {
    if (m.fecha === undefined) f.push("fecha");
    if (m.hora === undefined) f.push("hora");
  }
  return f;
}
