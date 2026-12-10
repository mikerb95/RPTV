"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import type { EstadoTablero } from "@/lib/asistencia/tablero";
import { TONO_TABLERO } from "@/lib/asistencia/tablero";
import type { Alerta } from "@/lib/asistencia/calculo/jornada";
import { Insignia, MarcoTabla, td, tdNum, th, thNum } from "./ui";
import { hm } from "./formato";

export type FilaTablero = {
  id: string;
  nombre: string;
  area: string | null;
  turno: string | null;
  estado: EstadoTablero;
  entrada: string;
  salida: string;
  trabajado: number;
  alertas: Alerta[];
};

const ALERTAS_VISIBLES: Alerta[] = ["sin_entrada", "duplicada", "tardanza", "salida_temprana", "extras_sobre_limite", "trabajo_en_novedad"];

export function TablaTablero({ filas, enlazar }: { filas: FilaTablero[]; enlazar: boolean }) {
  const t = useTranslations("panel.asistencia");
  const [ver, setVer] = useState<"todos" | "alerta" | "faltan">("todos");
  const alertasDe = (f: FilaTablero) => f.alertas.filter((a) => ALERTAS_VISIBLES.includes(a));
  const visibles = filas.filter((f) =>
    ver === "todos" ? true : ver === "faltan" ? f.estado === "sinLlegar" || f.estado === "incompleta" : alertasDe(f).length > 0 || f.estado === "sinLlegar" || f.estado === "incompleta",
  );
  return (
    <>
      <div role="group" aria-label={t("tablero.filtros.etiqueta")} className="mb-3 inline-flex max-w-full flex-wrap rounded-sm border border-line bg-surface-raised p-0.5">
        {(["todos", "alerta", "faltan"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={ver === v}
            onClick={() => setVer(v)}
            className={clsx("rounded-xs px-3 py-1.5 text-[14px] font-medium", ver === v ? "bg-accion text-on-accion" : "text-ink-muted hover:text-ink")}
          >
            {t(`tablero.filtros.${v}`)}
          </button>
        ))}
      </div>
      <MarcoTabla etiqueta={t("tablero.tabla.titulo")}>
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr>
              <th scope="col" className={th}>{t("comun.empleado")}</th>
              <th scope="col" className={th}>{t("tablero.tabla.turno")}</th>
              <th scope="col" className={th}>{t("comun.estado")}</th>
              <th scope="col" className={thNum}>{t("tablero.tabla.entrada")}</th>
              <th scope="col" className={thNum}>{t("tablero.tabla.salida")}</th>
              <th scope="col" className={thNum}>{t("tablero.tabla.trabajado")}</th>
              <th scope="col" className={th}>{t("tablero.tabla.alertas")}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((f) => (
              <tr key={f.id} className="hover:bg-surface-sunken/60">
                <td className={td}>
                  {enlazar ? (
                    <Link href={{ pathname: "/panel/empleados/[id]", params: { id: f.id } }} className="font-medium text-ink underline-offset-2 hover:underline">
                      {f.nombre}
                    </Link>
                  ) : (
                    <span className="font-medium">{f.nombre}</span>
                  )}
                  <span className="block text-[12px] text-ink-muted">{f.area ?? t("comun.sinArea")}</span>
                </td>
                <td className={clsx(td, "text-ink-muted tabular-nums")}>{f.turno ?? t("tablero.tabla.sinTurno")}</td>
                <td className={td}>
                  <Insignia tono={TONO_TABLERO[f.estado]}>{t(`estados.${f.estado}`)}</Insignia>
                </td>
                <td className={tdNum}>{f.entrada || "-"}</td>
                <td className={tdNum}>{f.salida || "-"}</td>
                <td className={tdNum}>{hm(f.trabajado, "-")}</td>
                <td className={td}>
                  <span className="flex flex-wrap gap-1">
                    {alertasDe(f).map((a) => (
                      <Insignia key={a} tono={a === "tardanza" || a === "salida_temprana" ? "alerta" : "uso"}>
                        {t(`alertas.${a}`)}
                      </Insignia>
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </MarcoTabla>
    </>
  );
}
