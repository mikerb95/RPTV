import { getLocale, getTranslations } from "next-intl/server";
import { clsx } from "clsx";
import { BarChart3 } from "lucide-react";
import { BUCKETS, totalizar, type Buckets } from "@/lib/asistencia/calculo/jornada";
import { festivosDeColombia } from "@/lib/asistencia/calculo/festivos";
import { combinarVigencias, parametrosEn, CLAVES_PARAMETRO, type ClaveParametro, type VigenciaParametro } from "@/lib/asistencia/calculo/parametros";
import { minutosAHora } from "@/lib/asistencia/calculo/tiempo";
import { buttonClass } from "@/components/ui/Button";
import { Encabezado, MarcoTabla, Seccion, SinDatos, campo, etiqueta, td, tdNum, th, thNum, thNumMulti } from "./ui";
import { BotonesReporte, DialogoFestivo, DialogoParametro, FormRecalcular } from "./ReporteAcciones";
import { AvisoApoyo } from "./AvisoApoyo";
import { fechaCorta, fechaLarga, hm, pesos } from "./formato";
import type { CalculoVista } from "./tipos";

export function formatoParametro(clave: ClaveParametro, valor: number): string {
  if (clave === "inicioNocturno" || clave === "finNocturno") return minutosAHora(valor);
  if (["recargoNocturno", "extraDiurna", "extraNocturna", "recargoDominical"].includes(clave)) return `${Math.round(valor * 1000) / 10} %`;
  if (clave === "toleranciaDuplicadoMin") return `${valor} min`;
  return `${valor} h`;
}

const COLS: (keyof Buckets)[] = BUCKETS;

export async function Reporte({
  desde,
  hasta,
  area,
  areas,
  calculos,
  valores,
  ajustesParametros,
  festivosAjustes,
  gestion,
  urlExcel,
}: {
  desde: string;
  hasta: string;
  area: string | null;
  areas: string[];
  calculos: CalculoVista[];
  valores: Record<string, number> | null;
  ajustesParametros: VigenciaParametro[];
  festivosAjustes: { fecha: string; nombre: string; tipo: string }[];
  gestion: boolean;
  urlExcel: string;
}) {
  const t = await getTranslations("panel.asistencia");
  const locale = await getLocale();
  const filas = calculos.map((c) => ({ e: c.empleado, tot: totalizar(c.dias) }));
  const total = totalizar(calculos.flatMap((c) => c.dias));
  const vigencias = combinarVigencias(ajustesParametros);
  const vigentes = parametrosEn(hasta, vigencias);
  const anio = Number(hasta.slice(0, 4));
  const fuenteVigente = (c: ClaveParametro) => {
    const v = vigencias.filter((x) => x.clave === c && x.desde <= hasta).sort((a, b) => b.desde.localeCompare(a.desde))[0];
    return v;
  };
  const totalValores = valores ? Object.values(valores).reduce((s, v) => s + v, 0) : 0;

  return (
    <>
      <Encabezado titulo={t("reportes.titulo")} texto={t("reportes.entradilla")}>
        <BotonesReporte urlExcel={urlExcel} />
      </Encabezado>
      <p className="mb-4 hidden text-[14px] print:block">
        {t("reportes.periodo")}: {fechaLarga(desde, locale)} - {fechaLarga(hasta, locale)}
        {area ? ` · ${area}` : ""}
      </p>

      <form className="mb-6 flex flex-wrap items-end gap-3 rounded-md border border-line bg-surface-raised p-3 print:hidden">
        <div>
          <label htmlFor="rep-desde" className={etiqueta}>{t("comun.desde")}</label>
          <input id="rep-desde" name="desde" type="date" defaultValue={desde} required className={campo} />
        </div>
        <div>
          <label htmlFor="rep-hasta" className={etiqueta}>{t("comun.hasta")}</label>
          <input id="rep-hasta" name="hasta" type="date" defaultValue={hasta} required className={campo} />
        </div>
        {areas.length > 1 && (
          <div>
            <label htmlFor="rep-area" className={etiqueta}>{t("comun.area")}</label>
            <select id="rep-area" name="area" defaultValue={area ?? ""} className={campo}>
              <option value="">{t("comun.todos")}</option>
              {areas.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" className={buttonClass("primario")}>{t("reportes.generar")}</button>
      </form>

      {filas.length === 0 ? (
        <SinDatos icono={BarChart3} titulo={t("reportes.vacio")} />
      ) : (
        <>
          <p className="mb-2 text-[13px] text-ink-muted">{t("reportes.enHoras")}</p>
          <MarcoTabla etiqueta={t("reportes.titulo")}>
            <table className="w-full min-w-[1100px] border-collapse print:min-w-0 print:text-[10px]">
              <thead>
                <tr>
                  <th scope="col" className={clsx(th, "sticky left-0 z-10 min-w-52")}>{t("comun.empleado")}</th>
                  <th scope="col" className={thNum}>{t("categorias.minutosTrabajados")}</th>
                  {COLS.map((k) => (
                    <th key={k} scope="col" className={clsx(thNumMulti, "w-24")}>{t(`categorias.${k}`)}</th>
                  ))}
                  <th scope="col" className={thNum}>{t("categorias.tardanza")}</th>
                  <th scope="col" className={thNum}>{t("categorias.ausencias")}</th>
                  {valores && <th scope="col" className={clsx(thNum, "min-w-32")}>{t("reportes.estimado")}</th>}
                </tr>
              </thead>
              <tbody>
                {filas.map(({ e, tot }) => (
                  <tr key={e.id} className="hover:bg-surface-sunken/60">
                    <th scope="row" className={clsx(td, "sticky left-0 whitespace-nowrap bg-surface-raised text-left font-medium")}>
                      {e.nombre}
                      <span className="block text-[12px] font-normal text-ink-muted">{e.area ?? t("comun.sinArea")}</span>
                    </th>
                    <td className={clsx(tdNum, "font-semibold")}>{hm(tot.minutosTrabajados, "-")}</td>
                    {COLS.map((k) => (
                      <td key={k} className={clsx(tdNum, k.startsWith("extras") && tot[k] > 0 && "text-estado-alerta")}>{hm(tot[k], "-")}</td>
                    ))}
                    <td className={tdNum}>{hm(tot.tardanza, "-")}</td>
                    <td className={clsx(tdNum, tot.ausencias > 0 && "text-estado-critico")}>{tot.ausencias || "-"}</td>
                    {valores && <td className={clsx(tdNum, "whitespace-nowrap")}>{valores[e.id] !== undefined ? pesos(valores[e.id], locale) : "-"}</td>}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-surface-sunken font-semibold">
                  <th scope="row" className={clsx(td, "sticky left-0 bg-surface-sunken text-left")}>{t("reportes.totales")}</th>
                  <td className={tdNum}>{hm(total.minutosTrabajados, "-")}</td>
                  {COLS.map((k) => (
                    <td key={k} className={tdNum}>{hm(total[k], "-")}</td>
                  ))}
                  <td className={tdNum}>{hm(total.tardanza, "-")}</td>
                  <td className={tdNum}>{total.ausencias || "-"}</td>
                  {valores && <td className={clsx(tdNum, "whitespace-nowrap")}>{pesos(totalValores, locale)}</td>}
                </tr>
              </tfoot>
            </table>
          </MarcoTabla>
        </>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Seccion titulo={t("reportes.parametros.titulo")} id="parametros" acciones={gestion ? <span className="print:hidden"><DialogoParametro hoy={hasta} /></span> : undefined}>
          <p className="mb-3 text-[14px] text-ink-muted">{t("reportes.parametros.texto")}</p>
          <MarcoTabla etiqueta={t("reportes.parametros.titulo")}>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={th}>{t("reportes.parametros.clave")}</th>
                  <th scope="col" className={thNum}>{t("reportes.parametros.valor")}</th>
                  <th scope="col" className={th}>{t("reportes.parametros.vigente")}</th>
                  <th scope="col" className={th}>{t("reportes.parametros.fuente")}</th>
                </tr>
              </thead>
              <tbody>
                {CLAVES_PARAMETRO.map((c) => {
                  const v = fuenteVigente(c);
                  return (
                    <tr key={c}>
                      <td className={td}>{t(`reportes.parametros.nombres.${c}`)}</td>
                      <td className={clsx(tdNum, "font-semibold")}>{formatoParametro(c, vigentes[c])}</td>
                      <td className={clsx(td, "tabular-nums text-ink-muted")}>{v && v.desde > "1990-01-01" ? fechaCorta(v.desde, locale) + ` ${v.desde.slice(0, 4)}` : "-"}</td>
                      <td className={clsx(td, "text-[13px] text-ink-muted")}>{v?.fuente}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </MarcoTabla>
          <details className="mt-3 print:hidden">
            <summary className="cursor-pointer text-[14px] font-medium text-enlace">{t("reportes.parametros.historial")}</summary>
            <ul className="mt-2 space-y-1 text-[13px] text-ink-muted">
              {vigencias.filter((v) => v.desde > "1990-01-01").map((v) => (
                <li key={`${v.clave}${v.desde}`} className="tabular-nums">
                  {v.desde} · {t(`reportes.parametros.nombres.${v.clave}`)}: <span className="font-medium text-ink">{formatoParametro(v.clave, v.valor)}</span> ({v.fuente})
                </li>
              ))}
            </ul>
          </details>
        </Seccion>

        <Seccion titulo={t("reportes.festivos.titulo", { anio })} id="festivos" acciones={gestion ? <span className="print:hidden"><DialogoFestivo hoy={hasta} /></span> : undefined} className="print:hidden">
          <p className="mb-3 text-[14px] text-ink-muted">{t("reportes.festivos.texto")}</p>
          <ul className="grid gap-x-6 gap-y-1 text-[14px] sm:grid-cols-2">
            {festivosDeColombia(anio).map((f) => (
              <li key={f.clave} className={clsx("flex justify-between gap-3 border-b border-line py-1", festivosAjustes.some((a) => a.fecha === f.fecha && a.tipo === "excluido") && "text-ink-muted line-through")}>
                <span>{f.nombre}</span>
                <span className="tabular-nums text-ink-muted">{fechaCorta(f.fecha, locale)}</span>
              </li>
            ))}
          </ul>
          {festivosAjustes.length > 0 && (
            <>
              <h3 className="mb-1 mt-4 text-[14px] font-semibold text-ink">{t("reportes.festivos.ajustes")}</h3>
              <ul className="text-[14px]">
                {festivosAjustes.map((f) => (
                  <li key={f.fecha} className="tabular-nums">
                    {f.fecha} · {f.nombre} ({f.tipo === "adicional" ? t("reportes.festivos.adicional") : t("reportes.festivos.excluido")})
                  </li>
                ))}
              </ul>
            </>
          )}
        </Seccion>
      </div>

      {gestion && (
        <Seccion titulo={t("reportes.recalcular.titulo")} id="recalcular" className="print:hidden">
          <p className="mb-3 text-[14px] text-ink-muted">{t("reportes.recalcular.texto")}</p>
          <FormRecalcular desde={desde} hasta={hasta} />
        </Seccion>
      )}
      <AvisoApoyo privacidad={false} />
    </>
  );
}
