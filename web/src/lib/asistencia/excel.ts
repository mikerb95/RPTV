import * as XLSX from "xlsx";
import { BUCKETS, totalizar, type JornadaCalculada } from "./calculo/jornada";
import { combinarVigencias, CLAVES_PARAMETRO, parametrosEn, type VigenciaParametro } from "./calculo/parametros";
import { minutosAHora } from "./calculo/tiempo";

/** Libro de Excel del reporte de horas: resumen por persona, detalle diario y parámetros usados. Horas en decimal. */
export function libroReporte(opciones: {
  desde: string;
  hasta: string;
  filas: { nombre: string; documento: string; area: string | null; dias: JornadaCalculada[]; valor?: number }[];
  etiquetas: Record<string, string>;
  aviso: string;
  ajustes: VigenciaParametro[];
}): ArrayBuffer {
  const { etiquetas: e } = opciones;
  const h = (min: number) => Math.round((min / 60) * 100) / 100;
  const libro = XLSX.utils.book_new();
  const conValor = opciones.filas.some((f) => f.valor !== undefined);

  const resumen: unknown[][] = [
    [`${e.titulo} ${opciones.desde} - ${opciones.hasta}`],
    [opciones.aviso],
    [],
    [e.empleado, e.documento, e.area, e.minutosTrabajados, ...BUCKETS.map((k) => e[k]), e.tardanza, e.salidaTemprana, e.ausencias, e.diasTrabajados, ...(conValor ? [e.estimado] : [])],
  ];
  for (const f of opciones.filas) {
    const t = totalizar(f.dias);
    resumen.push([f.nombre, f.documento, f.area ?? "", h(t.minutosTrabajados), ...BUCKETS.map((k) => h(t[k])), h(t.tardanza), h(t.salidaTemprana), t.ausencias, t.diasTrabajados, ...(conValor ? [f.valor ?? ""] : [])]);
  }
  const hojaResumen = XLSX.utils.aoa_to_sheet(resumen);
  hojaResumen["!cols"] = [{ wch: 28 }, { wch: 14 }, { wch: 16 }, ...Array(16).fill({ wch: 12 })];
  XLSX.utils.book_append_sheet(libro, hojaResumen, e.hojaResumen.slice(0, 31));

  const detalle: unknown[][] = [[e.empleado, e.documento, e.fecha, e.estado, e.entrada, e.salida, e.minutosTrabajados, ...BUCKETS.map((k) => e[k]), e.tardanza, e.salidaTemprana, e.alertas]];
  for (const f of opciones.filas) {
    for (const d of f.dias) {
      detalle.push([
        f.nombre,
        f.documento,
        d.fecha,
        e[`estado_${d.estado}`] ?? d.estado,
        d.entrada === null ? "" : minutosAHora(d.entrada),
        d.salida === null ? "" : minutosAHora(d.salida),
        h(d.minutosTrabajados),
        ...BUCKETS.map((k) => h(d[k])),
        h(d.tardanza),
        h(d.salidaTemprana),
        d.alertas.map((a) => e[`alerta_${a}`] ?? a).join(", "),
      ]);
    }
  }
  XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet(detalle), e.hojaDetalle.slice(0, 31));

  const vig = combinarVigencias(opciones.ajustes);
  const p = parametrosEn(opciones.hasta, vig);
  const params: unknown[][] = [[e.parametro, e.valor, e.fuente]];
  for (const c of CLAVES_PARAMETRO) {
    const v = vig.filter((x) => x.clave === c && x.desde <= opciones.hasta).sort((a, b) => b.desde.localeCompare(a.desde))[0];
    params.push([e[`param_${c}`] ?? c, p[c], v ? `${v.fuente} (${v.desde})` : ""]);
  }
  XLSX.utils.book_append_sheet(libro, XLSX.utils.aoa_to_sheet(params), e.hojaParametros.slice(0, 31));
  return XLSX.write(libro, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
}
