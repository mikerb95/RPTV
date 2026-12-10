import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/guard";
import { alcanceUsuario, hoyBogota, listarEmpleados, listarNovedades, seguro } from "@/lib/asistencia/datos";
import { puedeGestionar, ROLES_TODOS } from "@/lib/asistencia/permisos";
import { FormNovedad, TablaNovedades } from "@/components/panel/asistencia/Novedades";
import { EstadoBase } from "@/components/panel/asistencia/EstadoBase";
import { AvisoApoyo } from "@/components/panel/asistencia/AvisoApoyo";
import { Encabezado, Seccion } from "@/components/panel/asistencia/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/novedades">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.asistencia.meta.novedades" });
  return { title: t("title"), description: t("description") };
}

export default async function NovedadesPage({ params }: PageProps<"/[locale]/panel/novedades">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_TODOS });
  const t = await getTranslations("panel.asistencia.novedades");
  const gestion = puedeGestionar(user.rol);
  const r = await seguro(async () => {
    const alcance = await alcanceUsuario(user);
    const [novedades, empleados] = await Promise.all([listarNovedades(alcance), gestion ? listarEmpleados(alcance) : Promise.resolve([])]);
    return { novedades, empleados };
  });
  return (
    <>
      <Encabezado titulo={t("titulo")} texto={t("entradilla")} />
      {!r.ok ? (
        <EstadoBase motivo={r.motivo} />
      ) : !gestion && !user.empleadoId ? (
        <EstadoBase motivo="sinFicha" />
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 2xl:grid-cols-[minmax(0,1fr)_24rem]">
          <section aria-label={t("titulo")}>
            <TablaNovedades
              gestion={gestion}
              novedades={r.datos.novedades.map((n) => ({ id: n.id, empleadoId: n.empleadoId, nombre: n.nombre, tipo: n.tipo, desde: n.desde, hasta: n.hasta, estado: n.estado, soporte: n.soporte, observaciones: n.observaciones }))}
            />
          </section>
          <Seccion titulo={gestion ? t("nueva") : t("solicitar")} id="nueva-novedad" className="mt-0">
            <div className="rounded-md border border-line bg-surface-raised p-4">
              <FormNovedad empleados={gestion ? r.datos.empleados.map((e) => ({ id: e.id, nombre: e.nombre })) : null} hoy={hoyBogota()} />
            </div>
          </Seccion>
        </div>
      )}
      <AvisoApoyo privacidad={false} />
    </>
  );
}
