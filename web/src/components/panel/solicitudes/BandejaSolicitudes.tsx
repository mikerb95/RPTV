import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Tabla, type FilaTabla } from "@/components/panel/ui/Tabla";
import { Insignia } from "@/components/panel/ui/Insignia";
import { EstadoVacio } from "@/components/panel/ui/EstadoVacio";
import type { Solicitud } from "@/db/schema/sitio";
import { aQuery, TONO_ESTADO, type Filtros } from "./tonos";
import { etiquetaAsunto } from "./etiquetas";

/** Tabla de la bandeja. Cada nombre abre el detalle (?id=) sin perder los filtros. */
export async function BandejaSolicitudes({ filas, filtros, nombres }: { filas: Solicitud[]; filtros: Filtros; nombres: Record<string, string> }) {
  const t = await getTranslations("panel.solicitudes");
  const f = await getFormatter();
  const ts = await getTranslations("site.forms");

  const datos: FilaTabla[] = filas.map((s) => ({
    id: s.id,
    destacada: s.estado === "nueva",
    orden: {
      fecha: s.createdAt.getTime(),
      nombre: s.nombre,
      tipo: t(`tipos.${s.tipo}`),
      estado: ["nueva", "en_gestion", "respondida", "descartada"].indexOf(s.estado),
      asignado: s.asignadoA ? (nombres[s.asignadoA] ?? "") : null,
    },
    celdas: {
      fecha: (
        <time dateTime={s.createdAt.toISOString()} className="whitespace-nowrap text-ink-muted">
          {f.dateTime(s.createdAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
        </time>
      ),
      nombre: (
        <div className="min-w-[150px]">
          <Link
            href={{ pathname: "/panel/solicitudes", query: aQuery(filtros, { id: s.id }) }}
            scroll={false}
            className="font-semibold text-ink underline-offset-4 hover:text-destacado hover:underline"
          >
            {s.nombre}
          </Link>
          <p className="truncate text-[13px] text-ink-muted">{s.empresa || s.email}</p>
          <p className="text-[12px] text-ink-muted md:hidden">{f.dateTime(s.createdAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
        </div>
      ),
      tipo: <span className="whitespace-nowrap">{t(`tipos.${s.tipo}`)}</span>,
      asunto: <span className="line-clamp-1 max-w-[320px] text-ink-muted">{etiquetaAsunto(ts, s.tipo, s.asunto) || s.mensaje}</span>,
      estado: <Insignia tono={TONO_ESTADO[s.estado]}>{t(`estados.${s.estado}`)}</Insignia>,
      asignado: s.asignadoA ? (
        <span className="whitespace-nowrap">{nombres[s.asignadoA] ?? t("detalle.desconocido")}</span>
      ) : (
        <span className="text-ink-muted">{t("sinAsignar")}</span>
      ),
    },
  }));

  return (
    <Tabla
      titulo={t("tabla")}
      columnas={[
        { clave: "fecha", titulo: t("col.fecha"), ordenable: true, ancho: "120px", ocultaEnMovil: true },
        { clave: "nombre", titulo: t("col.nombre"), ordenable: true },
        { clave: "tipo", titulo: t("col.tipo"), ordenable: true, ocultaEnMovil: true },
        { clave: "asunto", titulo: t("col.asunto"), ocultaEnMovil: true },
        { clave: "estado", titulo: t("col.estado"), ordenable: true },
        { clave: "asignado", titulo: t("col.asignado"), ordenable: true, ocultaEnMovil: true },
      ]}
      filas={datos}
      vacio={<EstadoVacio titulo={t("vacio.titulo")} texto={t("vacio.texto")} />}
    />
  );
}
