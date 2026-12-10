"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { normalizar } from "@/lib/asistencia/importar/columnas";
import { Insignia, MarcoTabla, campo, td, th } from "./ui";
import type { EmpleadoVista } from "./tipos";

export function ListaEmpleados({ empleados }: { empleados: EmpleadoVista[] }) {
  const t = useTranslations("panel.asistencia");
  const [q, setQ] = useState("");
  const [inactivos, setInactivos] = useState(false);
  const nq = normalizar(q);
  const visibles = empleados.filter((e) => (inactivos || e.activo) && (!nq || normalizar(`${e.nombre} ${e.documento} ${e.codigoReloj ?? ""} ${e.area ?? ""}`).includes(nq)));
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <label htmlFor="buscar-emp" className="sr-only">{t("empleados.buscar")}</label>
          <input id="buscar-emp" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("empleados.buscar")} className={clsx(campo, "pl-9")} />
        </div>
        <label className="flex items-center gap-2 text-[14px] text-ink">
          <input type="checkbox" checked={inactivos} onChange={(e) => setInactivos(e.target.checked)} className="size-4 accent-[var(--accion)]" />
          {t("empleados.inactivos")}
        </label>
        <p role="status" className="text-[13px] text-ink-muted tabular-nums">{visibles.length} / {empleados.length}</p>
      </div>
      <MarcoTabla etiqueta={t("empleados.titulo")}>
        <table className="w-full min-w-[820px] border-collapse">
          <thead>
            <tr>
              <th scope="col" className={th}>{t("empleados.tabla.nombre")}</th>
              <th scope="col" className={th}>{t("empleados.tabla.documento")}</th>
              <th scope="col" className={th}>{t("empleados.tabla.codigo")}</th>
              <th scope="col" className={th}>{t("comun.area")}</th>
              <th scope="col" className={th}>{t("empleados.tabla.horario")}</th>
              <th scope="col" className={th}>{t("empleados.tabla.contrato")}</th>
              <th scope="col" className={th}>{t("empleados.tabla.autorizacion")}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && (
              <tr>
                <td colSpan={7} className={clsx(td, "py-8 text-center text-ink-muted")}>{t("empleados.vacio")}</td>
              </tr>
            )}
            {visibles.map((e) => (
              <tr key={e.id} className={clsx("hover:bg-surface-sunken/60", !e.activo && "text-ink-muted")}>
                <td className={td}>
                  <Link href={{ pathname: "/panel/empleados/[id]", params: { id: e.id } }} className="font-medium text-ink underline-offset-2 hover:underline">
                    {e.nombre}
                  </Link>
                  <span className="block text-[12px] text-ink-muted">{e.cargo}</span>
                </td>
                <td className={clsx(td, "tabular-nums")}>{e.documento}</td>
                <td className={clsx(td, "tabular-nums")}>{e.codigoReloj ?? "-"}</td>
                <td className={td}>{e.area ?? t("comun.sinArea")}</td>
                <td className={clsx(td, "tabular-nums")}>
                  {e.horario ? (
                    <>
                      {e.horario.nombre}
                      <span className="block text-[12px] text-ink-muted">{e.horario.horaEntrada} - {e.horario.horaSalida}</span>
                    </>
                  ) : (
                    "-"
                  )}
                </td>
                <td className={td}>{t(`empleados.contratos.${e.tipoContrato}` as "empleados.contratos.otro")}</td>
                <td className={td}>
                  <span className="flex flex-wrap gap-1">
                    <Insignia tono={e.autorizacion ? "disponible" : "alerta"}>{e.autorizacion ? t("comun.si") : t("comun.no")}</Insignia>
                    {!e.activo && <Insignia tono="inactivo">{t("empleados.tabla.activo")}: {t("comun.no")}</Insignia>}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </MarcoTabla>
    </div>
  );
}
