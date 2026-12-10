import { getLocale, getTranslations } from "next-intl/server";
import { clsx } from "clsx";
import type { JornadaCalculada } from "@/lib/asistencia/calculo/jornada";
import { diaSemana } from "@/lib/asistencia/calculo/tiempo";
import { fechaLarga, hm } from "./formato";
import { Punto, type Tono } from "./ui";

export const TONO_JORNADA: Record<JornadaCalculada["estado"], Tono> = {
  completa: "disponible",
  incompleta: "alerta",
  ausente: "critico",
  novedad: "uso",
  descanso: "inactivo",
  festivo: "inactivo",
};

/** Calendario mensual (lunes a domingo) con estado y horas de cada día. */
export async function CalendarioMes({ dias, titulo, hoy }: { dias: JornadaCalculada[]; titulo: string; hoy: string }) {
  const t = await getTranslations("panel.asistencia");
  const locale = await getLocale();
  const relleno = dias.length ? (diaSemana(dias[0].fecha) + 6) % 7 : 0;
  const celdas: (JornadaCalculada | null)[] = [...Array(relleno).fill(null), ...dias];
  while (celdas.length % 7) celdas.push(null);
  const semanas = Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  const cab = [1, 2, 3, 4, 5, 6, 0];
  // Hoy, una entrada sin salida es la jornada en curso, no una falta.
  const enCurso = (d: JornadaCalculada) => d.fecha === hoy && d.estado === "incompleta" && d.alertas.includes("sin_salida");
  const etiquetaDia = (d: JornadaCalculada) =>
    enCurso(d) ? t("estados.presente") : d.novedad ? t(`novedades.tipos.${d.novedad}` as "novedades.tipos.otro") : t(`estados.${d.estado}`);
  const extras = (d: JornadaCalculada) => d.extrasDiurnas + d.extrasNocturnas + d.extrasDominicalesDiurnas + d.extrasDominicalesNocturnas;
  return (
    <div>
      <table className="w-full table-fixed border-collapse">
        <caption className="sr-only">{titulo}</caption>
        <thead>
          <tr>
            {cab.map((d) => (
              <th key={d} scope="col" className="pb-2 text-left text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
                {t(`empleados.dias.${d}` as "empleados.dias.0")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanas.map((s, i) => (
            <tr key={i}>
              {s.map((d, j) =>
                d ? (
                  <td key={j} className="p-0.5 align-top">
                    <div
                      className={clsx(
                        "flex h-full min-h-16 flex-col overflow-hidden rounded-sm border p-1 text-[12px] sm:min-h-20 sm:p-1.5 md:min-h-24 md:p-2",
                        d.fecha === hoy ? "border-accion" : "border-line",
                        d.estado === "descanso" || d.estado === "festivo" ? "bg-surface-sunken" : "bg-surface-raised",
                        d.fecha > hoy && "opacity-50",
                      )}
                    >
                      <span className="flex items-center justify-between gap-1">
                        <span className={clsx("font-semibold tabular-nums", d.festivo ? "text-destacado" : "text-ink")}>{Number(d.fecha.slice(8))}</span>
                        {d.fecha <= hoy && <Punto tono={enCurso(d) ? "disponible" : TONO_JORNADA[d.estado]} />}
                      </span>
                      <span className="sr-only">{t("empleado.diaDetalle", { fecha: fechaLarga(d.fecha, locale), estado: etiquetaDia(d) })}</span>
                      {d.fecha <= hoy && (
                        <span aria-hidden className="mt-auto hidden truncate text-ink-muted sm:block">{etiquetaDia(d)}</span>
                      )}
                      {d.minutosTrabajados > 0 && (
                        <span className="flex flex-wrap gap-x-1 text-[11px] font-medium tabular-nums text-ink sm:text-[12px]">
                          <span>{hm(d.minutosTrabajados)}</span>
                          {extras(d) > 0 && <span className="hidden text-estado-alerta md:inline">+{hm(extras(d))}</span>}
                        </span>
                      )}
                    </div>
                  </td>
                ) : (
                  <td key={j} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <ul aria-label={t("empleado.leyenda")} className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-muted">
        {(["completa", "incompleta", "ausente", "novedad", "descanso"] as const).map((e) => (
          <li key={e} className="flex items-center gap-1.5">
            <Punto tono={TONO_JORNADA[e]} /> {t(`estados.${e}`)}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className="font-semibold text-destacado">15</span> {t("estados.festivo")}
        </li>
      </ul>
    </div>
  );
}
