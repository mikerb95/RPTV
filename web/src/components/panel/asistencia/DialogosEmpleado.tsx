"use client";

import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Dialogo } from "./Dialogo";
import { FormEmpleado } from "./FormEmpleado";
import { FormHorario } from "./FormHorario";
import type { EmpleadoVista } from "./tipos";

type Opcion = { id: string; nombre: string };

export function NuevoEmpleado({ horarios }: { horarios: Opcion[] }) {
  const t = useTranslations("panel.asistencia.empleados");
  return (
    <Dialogo boton={<><Plus aria-hidden className="size-4" /> {t("nuevo")}</>} titulo={t("form.tituloNuevo")}>
      {(cerrar) => <FormEmpleado horarios={horarios} alGuardar={cerrar} />}
    </Dialogo>
  );
}

export function EditarEmpleado({ empleado, horarios }: { empleado: EmpleadoVista; horarios: Opcion[] }) {
  const t = useTranslations("panel.asistencia");
  return (
    <Dialogo boton={t("comun.editar")} titulo={t("empleados.form.tituloEditar")} variante="secundario">
      {(cerrar) => <FormEmpleado empleado={empleado} horarios={horarios} alGuardar={cerrar} />}
    </Dialogo>
  );
}

export function NuevoHorario() {
  const t = useTranslations("panel.asistencia.empleados.horarios");
  return (
    <Dialogo boton={t("nuevo")} titulo={t("nuevo")} variante="secundario" claseBoton="px-3 py-1.5">
      {(cerrar) => <FormHorario alGuardar={cerrar} />}
    </Dialogo>
  );
}
