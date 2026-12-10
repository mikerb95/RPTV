import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { alcanceUsuario, listarEmpleados, listarHorarios, seguro } from "@/lib/asistencia/datos";
import { puedeGestionar, ROLES_LECTURA } from "@/lib/asistencia/permisos";
import { empleadoAVista } from "@/lib/asistencia/vista";
import { ListaEmpleados } from "@/components/panel/asistencia/ListaEmpleados";
import { Horarios } from "@/components/panel/asistencia/Horarios";
import { NuevoEmpleado, NuevoHorario } from "@/components/panel/asistencia/DialogosEmpleado";
import { EstadoBase } from "@/components/panel/asistencia/EstadoBase";
import { AvisoApoyo } from "@/components/panel/asistencia/AvisoApoyo";
import { Encabezado, Seccion } from "@/components/panel/asistencia/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/empleados">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.asistencia.meta.empleados" });
  return { title: t("title"), description: t("description") };
}

export default async function EmpleadosPage({ params }: PageProps<"/[locale]/panel/empleados">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_LECTURA });
  const t = await getTranslations("panel.asistencia.empleados");
  const gestion = puedeGestionar(user.rol);
  const r = await seguro(async () => {
    const [empleados, horarios] = await Promise.all([listarEmpleados(await alcanceUsuario(user), { inactivos: true }), listarHorarios()]);
    return { empleados, horarios };
  });
  const horariosOpc = r.ok ? r.datos.horarios.map((h) => ({ id: h.id, nombre: h.nombre })) : [];
  return (
    <>
      <Encabezado titulo={t("titulo")} texto={t("entradilla")}>
        {gestion && r.ok && (
          <NuevoEmpleado horarios={horariosOpc} />
        )}
      </Encabezado>
      {!r.ok ? (
        <EstadoBase motivo={r.motivo} />
      ) : (
        <>
          <ListaEmpleados empleados={r.datos.empleados.map((e) => empleadoAVista(e, gestion))} />
          <Seccion
            titulo={t("horarios.titulo")}
            id="horarios"
            acciones={
              gestion ? <NuevoHorario /> : undefined
            }
          >
            <Horarios horarios={r.datos.horarios} gestion={gestion} />
          </Seccion>
        </>
      )}
      <AvisoApoyo />
    </>
  );
}
