"use client";

import { useTranslations } from "next-intl";
import { guardarEmpleado } from "@/lib/asistencia/acciones";
import { FormAccion } from "./FormAccion";
import { ayuda, campo, etiqueta } from "./ui";
import type { EmpleadoVista } from "./tipos";

const CONTRATOS = ["indefinido", "fijo", "obra_labor", "aprendizaje", "prestacion_servicios", "otro"] as const;

export function FormEmpleado({ empleado, horarios, alGuardar }: { empleado?: EmpleadoVista; horarios: { id: string; nombre: string }[]; alGuardar?: () => void }) {
  const t = useTranslations("panel.asistencia.empleados");
  const tc = useTranslations("panel.asistencia.comun");
  const id = (c: string) => `emp-${empleado?.id ?? "nuevo"}-${c}`;
  return (
    <FormAccion accion={guardarEmpleado} boton={tc("guardar")} alGuardar={alGuardar} limpiar={!empleado}>
      <input type="hidden" name="id" value={empleado?.id ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id("nombre")} className={etiqueta}>{t("form.nombre")}</label>
          <input id={id("nombre")} name="nombre" required minLength={2} defaultValue={empleado?.nombre} className={campo} autoComplete="off" />
        </div>
        <div>
          <label htmlFor={id("doc")} className={etiqueta}>{t("form.documento")}</label>
          <input id={id("doc")} name="documento" required minLength={3} inputMode="numeric" defaultValue={empleado?.documento} className={`${campo} tabular-nums`} autoComplete="off" />
        </div>
        <div>
          <label htmlFor={id("cargo")} className={etiqueta}>{t("form.cargo")}</label>
          <input id={id("cargo")} name="cargo" defaultValue={empleado?.cargo ?? ""} className={campo} />
        </div>
        <div>
          <label htmlFor={id("area")} className={etiqueta}>{t("form.area")}</label>
          <input id={id("area")} name="area" defaultValue={empleado?.area ?? ""} className={campo} />
        </div>
        <div>
          <label htmlFor={id("contrato")} className={etiqueta}>{t("form.contrato")}</label>
          <select id={id("contrato")} name="tipoContrato" defaultValue={empleado?.tipoContrato ?? "indefinido"} className={campo}>
            {CONTRATOS.map((c) => (
              <option key={c} value={c}>{t(`contratos.${c}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("horario")} className={etiqueta}>{t("form.horario")}</label>
          <select id={id("horario")} name="horarioId" defaultValue={empleado?.horarioId ?? ""} className={campo}>
            <option value="">{t("form.sinHorario")}</option>
            {horarios.map((h) => (
              <option key={h.id} value={h.id}>{h.nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("codigo")} className={etiqueta}>{t("form.codigo")}</label>
          <input id={id("codigo")} name="codigoReloj" defaultValue={empleado?.codigoReloj ?? ""} className={`${campo} tabular-nums`} aria-describedby={id("codigo-ayuda")} />
          <p id={id("codigo-ayuda")} className={ayuda}>{t("form.codigoAyuda")}</p>
        </div>
        <div>
          <label htmlFor={id("salario")} className={etiqueta}>{t("form.salario")}</label>
          <input id={id("salario")} name="salarioBase" type="number" min={0} step={1000} defaultValue={empleado?.salarioBase ?? ""} className={`${campo} tabular-nums`} aria-describedby={id("salario-ayuda")} />
          <p id={id("salario-ayuda")} className={ayuda}>{t("form.salarioAyuda")}</p>
        </div>
        <div>
          <label htmlFor={id("email")} className={etiqueta}>{t("form.email")}</label>
          <input id={id("email")} name="email" type="email" defaultValue={empleado?.email ?? ""} className={campo} />
        </div>
        <div>
          <label htmlFor={id("ingreso")} className={etiqueta}>{t("form.ingreso")}</label>
          <input id={id("ingreso")} name="fechaIngreso" type="date" defaultValue={empleado?.fechaIngreso ?? ""} className={campo} />
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <label className="flex items-center gap-2 text-[15px]">
          <input type="checkbox" name="activo" defaultChecked={empleado?.activo ?? true} className="size-4 accent-[var(--accion)]" /> {t("form.activo")}
        </label>
        <div>
          <label className="flex items-start gap-2 text-[15px]">
            <input type="checkbox" name="autorizacionBiometricos" defaultChecked={empleado?.autorizacion ?? false} className="mt-1 size-4 accent-[var(--accion)]" aria-describedby={id("aut-ayuda")} /> {t("form.autorizacion")}
          </label>
          <p id={id("aut-ayuda")} className={`${ayuda} ml-6`}>{t("form.autorizacionAyuda")}</p>
        </div>
      </div>
    </FormAccion>
  );
}
