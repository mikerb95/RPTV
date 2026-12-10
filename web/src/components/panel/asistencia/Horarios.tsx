"use client";

import { useTranslations } from "next-intl";
import { Moon } from "lucide-react";
import { Dialogo } from "./Dialogo";
import { FormHorario } from "./FormHorario";
import { MarcoTabla, td, tdNum, th, thNum } from "./ui";

type H = { id: string; nombre: string; horaEntrada: string; horaSalida: string; minutosDescanso: number; toleranciaMinutos: number; diasSemana: number[]; cruzaMedianoche: boolean };

export function Horarios({ horarios, gestion }: { horarios: H[]; gestion: boolean }) {
  const t = useTranslations("panel.asistencia.empleados");
  const tc = useTranslations("panel.asistencia.comun");
  if (horarios.length === 0) return <p className="text-[14px] text-ink-muted">{t("horarios.vacio")}</p>;
  return (
    <MarcoTabla etiqueta={t("horarios.titulo")}>
      <table className="w-full min-w-[640px] border-collapse">
        <thead>
          <tr>
            <th scope="col" className={th}>{t("horarios.nombre")}</th>
            <th scope="col" className={thNum}>{t("horarios.entrada")}</th>
            <th scope="col" className={thNum}>{t("horarios.salida")}</th>
            <th scope="col" className={thNum}>{t("horarios.descanso")}</th>
            <th scope="col" className={thNum}>{t("horarios.tolerancia")}</th>
            <th scope="col" className={th}>{t("horarios.dias")}</th>
            {gestion && <th scope="col" className={th}><span className="sr-only">{tc("acciones")}</span></th>}
          </tr>
        </thead>
        <tbody>
          {horarios.map((h) => (
            <tr key={h.id}>
              <td className={td}>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  {h.nombre}
                  {h.cruzaMedianoche && (
                    <span className="inline-flex items-center gap-1 text-[12px] font-normal text-ink-muted">
                      <Moon aria-hidden className="size-3.5" /> {t("horarios.cruza")}
                    </span>
                  )}
                </span>
              </td>
              <td className={tdNum}>{h.horaEntrada}</td>
              <td className={tdNum}>{h.horaSalida}</td>
              <td className={tdNum}>{h.minutosDescanso}</td>
              <td className={tdNum}>{h.toleranciaMinutos}</td>
              <td className={td}>{[1, 2, 3, 4, 5, 6, 0].filter((d) => h.diasSemana.includes(d)).map((d) => t(`dias.${d}` as "dias.0")).join(" ")}</td>
              {gestion && (
                <td className={td}>
                  <Dialogo boton={tc("editar")} titulo={`${tc("editar")}: ${h.nombre}`} variante="texto">
                    {(cerrar) => <FormHorario horario={h} alGuardar={cerrar} />}
                  </Dialogo>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </MarcoTabla>
  );
}
