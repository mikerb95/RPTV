import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DatabaseZap } from "lucide-react";
import { requireUser } from "@/lib/auth/guard";
import { ROLES_SOLICITUDES } from "@/lib/auth/roles";
import { EncabezadoPanel } from "@/components/panel/ui/EncabezadoPanel";
import { Migas } from "@/components/panel/ui/Migas";
import { EstadoVacio } from "@/components/panel/ui/EstadoVacio";
import { BandejaSolicitudes } from "@/components/panel/solicitudes/BandejaSolicitudes";
import { PestanasEstado } from "@/components/panel/solicitudes/PestanasEstado";
import { FiltrosBandeja } from "@/components/panel/solicitudes/FiltrosBandeja";
import { BotonExportar } from "@/components/panel/solicitudes/BotonExportar";
import { DetalleSolicitud } from "@/components/panel/solicitudes/DetalleSolicitud";
import { aQuery } from "@/components/panel/solicitudes/tonos";
import { LIMITE, leerFiltros, listarResponsables, listarSolicitudes, obtenerSolicitud } from "./_datos";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel/solicitudes">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.meta.solicitudes" });
  return { title: t("title"), description: t("description") };
}

export default async function SolicitudesPage({ params, searchParams }: PageProps<"/[locale]/panel/solicitudes">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser({ roles: ROLES_SOLICITUDES });
  const t = await getTranslations("panel");
  const sp = await searchParams;
  const filtros = leerFiltros(sp);
  const idDetalle = typeof sp.id === "string" ? sp.id : undefined;

  const [bandeja, responsables, detalle] = await Promise.all([
    listarSolicitudes(filtros, user.id),
    listarResponsables(),
    idDetalle ? obtenerSolicitud(idDetalle) : Promise.resolve(null),
  ]);
  const nombres = Object.fromEntries(responsables.map((r) => [r.id, r.name]));
  const query = aQuery(filtros);

  return (
    <>
      <EncabezadoPanel
        titulo={t("solicitudes.titulo")}
        texto={t("solicitudes.entradilla")}
        migas={<Migas items={[{ label: t("menu.inicio"), href: "/panel" }, { label: t("menu.solicitudes") }]} />}
      >
        {bandeja.ok && bandeja.filas.length > 0 && <BotonExportar filtros={query} />}
      </EncabezadoPanel>

      {!bandeja.ok ? (
        <EstadoVacio icono={DatabaseZap} titulo={t("comun.sinDatos.titulo")} texto={t(`comun.sinDatos.${bandeja.motivo}`)} />
      ) : (
        <>
          <PestanasEstado filtros={filtros} conteos={bandeja.conteos} />
          <FiltrosBandeja filtros={filtros} />
          {bandeja.truncado && (
            <p role="status" className="mb-3 rounded-sm bg-estado-alerta-fondo px-3 py-2 text-[14px] text-estado-alerta">
              {t("solicitudes.truncado", { n: LIMITE })}
            </p>
          )}
          <BandejaSolicitudes filas={bandeja.filas} filtros={filtros} nombres={nombres} />
        </>
      )}

      {detalle && <DetalleSolicitud key={detalle.id} solicitud={detalle} responsables={responsables} query={query} />}
    </>
  );
}
