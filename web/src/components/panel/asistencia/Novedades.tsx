"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { clsx } from "clsx";
import { crearNovedad, revisarNovedad } from "@/lib/asistencia/acciones";
import { rangoFechas } from "@/lib/asistencia/calculo/tiempo";
import { FormAccion } from "./FormAccion";
import { Insignia, MarcoTabla, ayuda, campo, etiqueta, td, tdNum, th, thNum, type Tono } from "./ui";
import { fechaCorta } from "./formato";
import type { NovedadVista } from "./tipos";

const TIPOS = ["incapacidad", "vacaciones", "permiso", "licencia", "calamidad", "compensatorio", "otro"] as const;
const TONO: Record<NovedadVista["estado"], Tono> = { pendiente: "alerta", aprobada: "disponible", rechazada: "inactivo" };

export function FormNovedad({ empleados, hoy }: { empleados: { id: string; nombre: string }[] | null; hoy: string }) {
  const t = useTranslations("panel.asistencia");
  return (
    <FormAccion accion={crearNovedad} boton={t("comun.guardar")} limpiar>
      <div className="grid gap-4 sm:grid-cols-2">
        {empleados && (
          <div className="sm:col-span-2">
            <label htmlFor="nov-emp" className={etiqueta}>{t("comun.empleado")}</label>
            <select id="nov-emp" name="empleadoId" required className={campo}>
              <option value="">{t("comun.empleado")}</option>
              {empleados.map((e) => (
                <option key={e.id} value={e.id}>{e.nombre}</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="nov-tipo" className={etiqueta}>{t("novedades.tipo")}</label>
          <select id="nov-tipo" name="tipo" className={campo}>
            {TIPOS.map((x) => (
              <option key={x} value={x}>{t(`novedades.tipos.${x}`)}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:col-span-2">
          <div>
            <label htmlFor="nov-desde" className={etiqueta}>{t("comun.desde")}</label>
            <input id="nov-desde" name="desde" type="date" required defaultValue={hoy} className={campo} />
          </div>
          <div>
            <label htmlFor="nov-hasta" className={etiqueta}>{t("comun.hasta")}</label>
            <input id="nov-hasta" name="hasta" type="date" required defaultValue={hoy} className={campo} />
          </div>
        </div>
        <div>
          <label htmlFor="nov-sop" className={etiqueta}>{t("novedades.soporte")}</label>
          <input id="nov-sop" name="soporte" className={campo} aria-describedby="nov-sop-a" />
          <p id="nov-sop-a" className={ayuda}>{t("novedades.soporteAyuda")}</p>
        </div>
        <div>
          <label htmlFor="nov-obs" className={etiqueta}>{t("novedades.observaciones")}</label>
          <textarea id="nov-obs" name="observaciones" rows={2} className={campo} />
        </div>
      </div>
    </FormAccion>
  );
}

function Revisar({ id, estado, etiquetaBoton, variante }: { id: string; estado: "aprobada" | "rechazada"; etiquetaBoton: string; variante: "primario" | "secundario" }) {
  return (
    <FormAccion accion={revisarNovedad} boton={etiquetaBoton} variante={variante} compacto className="inline-block [&>div]:mt-0">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="estado" value={estado} />
    </FormAccion>
  );
}

export function TablaNovedades({ novedades, gestion }: { novedades: NovedadVista[]; gestion: boolean }) {
  const t = useTranslations("panel.asistencia");
  const locale = useLocale();
  const [filtro, setFiltro] = useState<"todos" | NovedadVista["estado"]>("todos");
  const visibles = novedades.filter((n) => filtro === "todos" || n.estado === filtro);
  return (
    <div>
      <div role="group" aria-label={t("comun.filtrar")} className="mb-3 inline-flex max-w-full flex-wrap rounded-sm border border-line bg-surface-raised p-0.5">
        {(["todos", "pendiente", "aprobada", "rechazada"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={filtro === v} onClick={() => setFiltro(v)} className={clsx("rounded-xs px-3 py-1.5 text-[14px] font-medium", filtro === v ? "bg-accion text-on-accion" : "text-ink-muted hover:text-ink")}>
            {v === "todos" ? t("comun.todos") : t(`novedades.estados.${v}`)}
            <span className="ml-1 tabular-nums opacity-70">{v === "todos" ? novedades.length : novedades.filter((n) => n.estado === v).length}</span>
          </button>
        ))}
      </div>
      <MarcoTabla etiqueta={t("novedades.titulo")}>
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr>
              <th scope="col" className={th}>{t("comun.empleado")}</th>
              <th scope="col" className={th}>{t("novedades.tipo")}</th>
              <th scope="col" className={th}>{t("comun.desde")}</th>
              <th scope="col" className={th}>{t("comun.hasta")}</th>
              <th scope="col" className={thNum}>{t("novedades.dias")}</th>
              <th scope="col" className={th}>{t("novedades.soporte")}</th>
              <th scope="col" className={th}>{t("comun.estado")}</th>
              {gestion && <th scope="col" className={th}><span className="sr-only">{t("comun.acciones")}</span></th>}
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && (
              <tr>
                <td colSpan={8} className={clsx(td, "py-8 text-center text-ink-muted")}>{t("novedades.vacio")}</td>
              </tr>
            )}
            {visibles.map((n) => (
              <tr key={n.id}>
                <td className={clsx(td, "whitespace-nowrap font-medium")}>{n.nombre}</td>
                <td className={td}>{t(`novedades.tipos.${n.tipo}` as "novedades.tipos.otro")}</td>
                <td className={clsx(td, "whitespace-nowrap tabular-nums")}>{fechaCorta(n.desde, locale)}</td>
                <td className={clsx(td, "whitespace-nowrap tabular-nums")}>{fechaCorta(n.hasta, locale)}</td>
                <td className={tdNum}>{rangoFechas(n.desde, n.hasta).length}</td>
                <td className={clsx(td, "max-w-56 truncate text-ink-muted")} title={n.observaciones ?? undefined}>{n.soporte ?? "-"}</td>
                <td className={td}><Insignia tono={TONO[n.estado]}>{t(`novedades.estados.${n.estado}`)}</Insignia></td>
                {gestion && (
                  <td className={td}>
                    {n.estado === "pendiente" && (
                      <span className="flex flex-nowrap gap-2">
                        <Revisar id={n.id} estado="aprobada" etiquetaBoton={t("novedades.aprobar")} variante="primario" />
                        <Revisar id={n.id} estado="rechazada" etiquetaBoton={t("novedades.rechazar")} variante="secundario" />
                      </span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </MarcoTabla>
    </div>
  );
}
