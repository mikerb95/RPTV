import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { ajustesFestivos, seguro } from "@/lib/asistencia/datos";
import { datosReporte, leerPeriodo } from "@/lib/asistencia/reporte";
import { puedeGestionar, ROLES_LECTURA } from "@/lib/asistencia/permisos";
import { empleadoAVista } from "@/lib/asistencia/vista";
import { Reporte } from "@/components/panel/asistencia/Reporte";
import { EstadoBase } from "@/components/panel/asistencia/EstadoBase";
import { Encabezado } from "@/components/panel/asistencia/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/reportes">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.asistencia.meta.reportes" });
  return { title: t("title"), description: t("description") };
}

export default async function ReportesPage({ params, searchParams }: PageProps<"/[locale]/panel/reportes">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_LECTURA });
  const { desde, hasta, area } = leerPeriodo(await searchParams);
  const gestion = puedeGestionar(user.rol);
  const r = await seguro(async () => ({ ...(await datosReporte(user, desde, hasta, area)), festivos: (await ajustesFestivos()).filas }));
  if (!r.ok) {
    const t = await getTranslations("panel.asistencia.reportes");
    return (
      <>
        <Encabezado titulo={t("titulo")} texto={t("entradilla")} />
        <EstadoBase motivo={r.motivo} />
      </>
    );
  }
  const q = new URLSearchParams({ desde, hasta, locale, ...(area ? { area } : {}) });
  return (
    <Reporte
      desde={desde}
      hasta={hasta}
      area={area}
      areas={r.datos.areas}
      calculos={r.datos.calculos.map((c) => ({ empleado: empleadoAVista(c.empleado, gestion), dias: c.dias }))}
      valores={r.datos.valores}
      ajustesParametros={r.datos.ajustes}
      festivosAjustes={r.datos.festivos}
      gestion={gestion}
      urlExcel={`/api/asistencia/reporte?${q}`}
    />
  );
}
