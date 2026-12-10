"use client";

import { useTranslations } from "next-intl";
import { guardarHorario } from "@/lib/asistencia/acciones";
import { FormAccion } from "./FormAccion";
import { ayuda, campo, etiqueta } from "./ui";

type H = { id: string; nombre: string; horaEntrada: string; horaSalida: string; minutosDescanso: number; toleranciaMinutos: number; diasSemana: number[] };

export function FormHorario({ horario, alGuardar }: { horario?: H; alGuardar?: () => void }) {
  const t = useTranslations("panel.asistencia.empleados");
  const tc = useTranslations("panel.asistencia.comun");
  const id = (c: string) => `hor-${horario?.id ?? "nuevo"}-${c}`;
  const dias = horario?.diasSemana ?? [1, 2, 3, 4, 5];
  return (
    <FormAccion accion={guardarHorario} boton={tc("guardar")} alGuardar={alGuardar} limpiar={!horario}>
      <input type="hidden" name="id" value={horario?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={id("nombre")} className={etiqueta}>{t("horarios.nombre")}</label>
          <input id={id("nombre")} name="nombre" required defaultValue={horario?.nombre} className={campo} />
        </div>
        <div>
          <label htmlFor={id("ent")} className={etiqueta}>{t("horarios.entrada")}</label>
          <input id={id("ent")} name="horaEntrada" type="time" required defaultValue={horario?.horaEntrada ?? "08:00"} className={campo} />
        </div>
        <div>
          <label htmlFor={id("sal")} className={etiqueta}>{t("horarios.salida")}</label>
          <input id={id("sal")} name="horaSalida" type="time" required defaultValue={horario?.horaSalida ?? "17:00"} className={campo} aria-describedby={id("sal-ayuda")} />
          <p id={id("sal-ayuda")} className={ayuda}>{t("horarios.cruzaAyuda")}</p>
        </div>
        <div>
          <label htmlFor={id("desc")} className={etiqueta}>{t("horarios.descanso")}</label>
          <input id={id("desc")} name="minutosDescanso" type="number" min={0} max={240} defaultValue={horario?.minutosDescanso ?? 60} className={campo} />
        </div>
        <div>
          <label htmlFor={id("tol")} className={etiqueta}>{t("horarios.tolerancia")}</label>
          <input id={id("tol")} name="toleranciaMinutos" type="number" min={0} max={120} defaultValue={horario?.toleranciaMinutos ?? 5} className={campo} />
        </div>
      </div>
      <fieldset className="mt-4">
        <legend className={etiqueta}>{t("horarios.dias")}</legend>
        <div className="flex flex-wrap gap-3">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <label key={d} className="flex items-center gap-1.5 text-[15px]">
              <input type="checkbox" name="diasSemana" value={d} defaultChecked={dias.includes(d)} className="size-4 accent-[var(--accion)]" />
              {t(`dias.${d}` as "dias.0")}
            </label>
          ))}
        </div>
      </fieldset>
    </FormAccion>
  );
}
