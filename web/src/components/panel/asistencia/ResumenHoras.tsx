import { getLocale, getTranslations } from "next-intl/server";
import { BUCKETS, type Totales } from "@/lib/asistencia/calculo/jornada";
import { hm, pesos } from "./formato";

/** Totales del periodo por categoría y, si hay salario, el estimado de recargos y extras. */
export async function ResumenHoras({ totales, valores }: { totales: Totales; valores?: { total: number; salario: number } | null }) {
  const t = await getTranslations("panel.asistencia");
  const locale = await getLocale();
  const filas = [["minutosTrabajados", totales.minutosTrabajados], ...BUCKETS.map((k) => [k, totales[k]] as const), ["tardanza", totales.tardanza], ["salidaTemprana", totales.salidaTemprana]] as const;
  return (
    <div className="rounded-md border border-line bg-surface-raised p-4">
      <dl className="divide-y divide-line text-[14px]">
        {filas.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 py-1.5">
            <dt className={k === "minutosTrabajados" ? "font-semibold text-ink" : "text-ink-muted"}>{t(`categorias.${k}`)}</dt>
            <dd className={k === "minutosTrabajados" ? "font-semibold tabular-nums text-ink" : "tabular-nums text-ink"}>{hm(v, "-")}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3 py-1.5">
          <dt className="text-ink-muted">{t("categorias.ausencias")}</dt>
          <dd className="tabular-nums text-ink">{totales.ausencias}</dd>
        </div>
      </dl>
      {valores !== undefined && (
        <div className="mt-4 rounded-sm bg-surface-sunken p-3">
          <p className="text-[13px] font-medium text-ink-muted">{t("empleado.valores")}</p>
          {valores ? (
            <>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{pesos(valores.total, locale)}</p>
              <p className="mt-0.5 text-[12px] text-ink-muted">{t("empleado.valoresAyuda", { salario: pesos(valores.salario, locale) })}</p>
            </>
          ) : (
            <p className="mt-1 text-[13px] text-ink-muted">{t("empleado.sinSalario")}</p>
          )}
        </div>
      )}
    </div>
  );
}
