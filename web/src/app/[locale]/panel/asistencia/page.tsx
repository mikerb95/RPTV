import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { alcanceUsuario, calcularEmpleados, hoyBogota, listarEmpleados, seguro } from "@/lib/asistencia/datos";
import { minutosLocales, sumarDias } from "@/lib/asistencia/calculo/tiempo";
import { ROLES_LECTURA } from "@/lib/asistencia/permisos";
import { empleadoAVista } from "@/lib/asistencia/vista";
import { TableroDia } from "@/components/panel/asistencia/TableroDia";
import { EstadoBase } from "@/components/panel/asistencia/EstadoBase";
import { Encabezado } from "@/components/panel/asistencia/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/asistencia">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.asistencia.meta.tablero" });
  return { title: t("title"), description: t("description") };
}

export default async function TableroPage({ params }: PageProps<"/[locale]/panel/asistencia">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_LECTURA });
  const t = await getTranslations("panel.asistencia");
  const hoy = hoyBogota();
  const r = await seguro(async () => {
    const lista = await listarEmpleados(await alcanceUsuario(user));
    return calcularEmpleados(lista, sumarDias(hoy, -1), hoy);
  });
  if (!r.ok) {
    return (
      <>
        <Encabezado titulo={t("tablero.titulo")} texto={t("tablero.entradilla")} />
        <EstadoBase motivo={r.motivo} />
      </>
    );
  }
  const gestion = user.rol !== "empleado";
  return (
    <TableroDia
      fecha={hoy}
      ahoraMin={minutosLocales(new Date())}
      gestion={gestion}
      calculos={r.datos.map((c) => ({ empleado: empleadoAVista(c.empleado, false), dias: c.dias }))}
    />
  );
}
