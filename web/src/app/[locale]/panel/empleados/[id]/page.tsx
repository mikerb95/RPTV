import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { ajustesParametros, alcanceUsuario, calcularEmpleados, hoyBogota, listarHorarios, marcacionesDe, obtenerEmpleado, seguro } from "@/lib/asistencia/datos";
import { puedeGestionar, ROLES_LECTURA, veEmpleado } from "@/lib/asistencia/permisos";
import { empleadoAVista, marcacionAVista } from "@/lib/asistencia/vista";
import { resolverParametros } from "@/lib/asistencia/calculo/parametros";
import { valorarPeriodo } from "@/lib/asistencia/calculo/valores";
import { sumarDias } from "@/lib/asistencia/calculo/tiempo";
import { DetalleEmpleado } from "@/components/panel/asistencia/DetalleEmpleado";
import { EstadoBase } from "@/components/panel/asistencia/EstadoBase";
import { Encabezado } from "@/components/panel/asistencia/ui";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/empleados/[id]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.asistencia.meta.empleado" });
  return { title: t("title"), description: t("description") };
}

export default async function EmpleadoPage({ params, searchParams }: PageProps<"/[locale]/panel/empleados/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_LECTURA });
  if (!UUID.test(id)) notFound();
  const sp = await searchParams;
  const hoy = hoyBogota();
  const mes = typeof sp.mes === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.mes) ? sp.mes : hoy.slice(0, 7);
  const desde = `${mes}-01`;
  const hasta = sumarDias(`${mes.slice(0, 4)}-${String(Number(mes.slice(5)) % 12 + 1).padStart(2, "0")}-01`.replace(/^(\d{4})-01-01$/, (_, y) => `${Number(y) + (mes.endsWith("12") ? 1 : 0)}-01-01`), -1);
  const gestion = puedeGestionar(user.rol);

  const r = await seguro(async () => {
    const e = await obtenerEmpleado(id);
    if (!e) return null;
    if (!veEmpleado(await alcanceUsuario(user), e)) return null;
    const [[calc], marcas, horarios, ajustes] = await Promise.all([calcularEmpleados([e], desde, hasta), marcacionesDe(id, desde, hasta), gestion ? listarHorarios() : Promise.resolve([]), ajustesParametros()]);
    return { e, dias: calc.dias, marcas, horarios, ajustes };
  });
  if (r.ok && !r.datos) notFound();
  if (!r.ok) {
    const t = await getTranslations("panel.asistencia.meta.empleado");
    return (
      <>
        <Encabezado titulo={t("title")} />
        <EstadoBase motivo={r.motivo} />
      </>
    );
  }
  const { e, dias, marcas, horarios, ajustes } = r.datos!;
  const salario = gestion && e.salarioBase !== null ? Number(e.salarioBase) : null;
  const valores = gestion
    ? salario !== null
      ? { total: valorarPeriodo(dias.filter((d) => d.fecha <= hoy), salario, resolverParametros(ajustes)).total, salario }
      : null
    : undefined;
  return (
    <DetalleEmpleado
      empleado={empleadoAVista(e, gestion)}
      mes={mes}
      dias={dias}
      marcaciones={marcas.map(marcacionAVista)}
      valores={valores}
      gestion={gestion}
      horarios={horarios.map((h) => ({ id: h.id, nombre: h.nombre }))}
      hoy={hoy}
    />
  );
}
