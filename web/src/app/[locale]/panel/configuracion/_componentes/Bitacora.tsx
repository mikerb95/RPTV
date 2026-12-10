import { getFormatter, getTranslations } from "next-intl/server";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import { Tabla, type FilaTabla } from "@/components/panel/ui/Tabla";
import { EstadoVacio } from "@/components/panel/ui/EstadoVacio";
import { controlClass } from "@/components/panel/ui/Campo";
import type { FilaBitacora, FiltrosBitacora } from "../_datos";

function resumen(detalle: unknown) {
  if (detalle == null) return "";
  try {
    return JSON.stringify(detalle);
  } catch {
    return String(detalle);
  }
}

/** Bitácora de auditoría: solo lectura, filtrable por entidad, persona y rango de fechas. */
export async function Bitacora({
  filas,
  entidades,
  usuarios,
  filtros,
  limite,
}: {
  filas: FilaBitacora[];
  entidades: string[];
  usuarios: { id: string; name: string }[];
  filtros: FiltrosBitacora;
  limite: number;
}) {
  const t = await getTranslations("panel.configuracion.bitacora");
  const f = await getFormatter();
  const hayFiltros = Boolean(filtros.entidad || filtros.usuario || filtros.desde || filtros.hasta);

  const datos: FilaTabla[] = filas.map((r) => ({
    id: r.id,
    orden: { fecha: r.createdAt.getTime(), usuario: r.nombre ?? "", accion: r.accion, entidad: r.entidad },
    celdas: {
      fecha: (
        <time dateTime={r.createdAt.toISOString()} className="whitespace-nowrap text-[13px] text-ink-muted">
          {f.dateTime(r.createdAt, { dateStyle: "medium", timeStyle: "medium" })}
        </time>
      ),
      usuario: <span className="whitespace-nowrap">{r.nombre ?? t("sistema")}</span>,
      accion: <code className="whitespace-nowrap rounded-xs bg-surface-raised px-1.5 py-0.5 font-mono text-[12px]">{r.accion}</code>,
      entidad: (
        <span className="whitespace-nowrap text-[13px]">
          {r.entidad}
          {r.entidadId && <span className="ml-1 font-mono text-[12px] text-ink-muted">{r.entidadId.slice(0, 8)}</span>}
        </span>
      ),
      detalle: r.detalle ? (
        <details className="max-w-[360px] text-[12px]">
          <summary className="cursor-pointer text-enlace">{t("ver")}</summary>
          <pre className="mt-1 whitespace-pre-wrap break-all rounded-xs bg-surface-raised p-2 font-mono text-[12px] text-ink-muted">{resumen(r.detalle)}</pre>
        </details>
      ) : (
        <span className="text-ink-muted">·</span>
      ),
    },
  }));

  return (
    <section aria-labelledby="cfg-bitacora">
      <h2 id="cfg-bitacora" className="text-[19px] font-semibold">
        {t("titulo")}
      </h2>
      <p className="mb-4 mt-0.5 text-[14px] text-ink-muted">{t("texto", { n: limite })}</p>

      <form role="search" aria-label={t("filtros")} className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_160px_160px_auto] lg:items-end">
        <input type="hidden" name="seccion" value="bitacora" />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-entidad" className="text-[13px] font-semibold">
            {t("entidad")}
          </label>
          <select id="b-entidad" name="entidad" defaultValue={filtros.entidad ?? ""} className={clsx(controlClass, "h-10")}>
            <option value="">{t("todas")}</option>
            {entidades.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-usuario" className="text-[13px] font-semibold">
            {t("usuario")}
          </label>
          <select id="b-usuario" name="usuario" defaultValue={filtros.usuario ?? ""} className={clsx(controlClass, "h-10")}>
            <option value="">{t("todos")}</option>
            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-desde" className="text-[13px] font-semibold">
            {t("desde")}
          </label>
          <input id="b-desde" name="desde" type="date" defaultValue={filtros.desde} className={clsx(controlClass, "h-10 tabular-nums")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="b-hasta" className="text-[13px] font-semibold">
            {t("hasta")}
          </label>
          <input id="b-hasta" name="hasta" type="date" defaultValue={filtros.hasta} className={clsx(controlClass, "h-10 tabular-nums")} />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="h-10 rounded-xs bg-accion px-4 text-[14px] font-semibold text-on-accion hover:bg-accion-hover">
            {t("aplicar")}
          </button>
          {hayFiltros && (
            <Link href={{ pathname: "/panel/configuracion", query: { seccion: "bitacora" } }} className="text-[14px] text-enlace underline underline-offset-4">
              {t("limpiar")}
            </Link>
          )}
        </div>
      </form>

      <Tabla
        titulo={t("titulo")}
        porPagina={30}
        columnas={[
          { clave: "fecha", titulo: t("col.fecha"), ordenable: true },
          { clave: "usuario", titulo: t("col.usuario"), ordenable: true },
          { clave: "accion", titulo: t("col.accion"), ordenable: true },
          { clave: "entidad", titulo: t("col.entidad"), ordenable: true, ocultaEnMovil: true },
          { clave: "detalle", titulo: t("col.detalle"), ocultaEnMovil: true },
        ]}
        filas={datos}
        vacio={<EstadoVacio titulo={t("vacio")} texto={hayFiltros ? t("vacioFiltros") : undefined} />}
      />
    </section>
  );
}
