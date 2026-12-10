import { getTranslations } from "next-intl/server";
import { getUser } from "@/lib/auth/guard";
import { routing } from "@/i18n/routing";
import { hasLocale } from "next-intl";
import { libroReporte } from "@/lib/asistencia/excel";
import { datosReporte, leerPeriodo } from "@/lib/asistencia/reporte";
import { ROLES_LECTURA } from "@/lib/asistencia/permisos";
import { BUCKETS } from "@/lib/asistencia/calculo/jornada";
import { CLAVES_PARAMETRO } from "@/lib/asistencia/calculo/parametros";
import { dbConfigured } from "@/db";

/** GET /api/asistencia/reporte?desde=AAAA-MM-DD&hasta=AAAA-MM-DD&area=...&locale=es  ->  .xlsx */
export async function GET(req: Request) {
  const user = await getUser();
  if (!user) return new Response("No autenticado", { status: 401 });
  if (!ROLES_LECTURA.includes(user.rol)) return new Response("Sin permiso", { status: 403 });
  if (!dbConfigured) return new Response("Base de datos no configurada", { status: 503 });

  const url = new URL(req.url);
  const sp = Object.fromEntries(url.searchParams);
  const locale = hasLocale(routing.locales, sp.locale) ? sp.locale : routing.defaultLocale;
  const { desde, hasta, area } = leerPeriodo(sp);
  const t = await getTranslations({ locale, namespace: "panel.asistencia" });

  try {
    const { calculos, valores, ajustes } = await datosReporte(user, desde, hasta, area);
    const etiquetas: Record<string, string> = {
      titulo: t("reportes.titulo"),
      empleado: t("comun.empleado"),
      area: t("comun.area"),
      fecha: t("comun.fecha"),
      estado: t("comun.estado"),
      estimado: t("reportes.estimado"),
      ...Object.fromEntries((["documento", "entrada", "salida", "alertas", "parametro", "valor", "fuente", "hojaResumen", "hojaDetalle", "hojaParametros"] as const).map((k) => [k, t(`excel.${k}`)])),
      ...Object.fromEntries((["minutosTrabajados", ...BUCKETS, "tardanza", "salidaTemprana", "ausencias", "diasTrabajados"] as const).map((k) => [k, t(`categorias.${k}`)])),
      ...Object.fromEntries((["completa", "incompleta", "ausente", "novedad", "descanso", "festivo"] as const).map((k) => [`estado_${k}`, t(`estados.${k}`)])),
      ...Object.fromEntries(
        (["sin_salida", "sin_entrada", "duplicada", "ausencia", "tardanza", "salida_temprana", "extras_sobre_limite", "trabajo_en_novedad", "descanso_descontado", "ajuste_semanal"] as const).map((k) => [`alerta_${k}`, t(`alertas.${k}`)]),
      ),
      ...Object.fromEntries(CLAVES_PARAMETRO.map((c) => [`param_${c}`, t(`reportes.parametros.nombres.${c}`)])),
    };
    const datos = libroReporte({
      desde,
      hasta,
      filas: calculos.map((c) => ({ nombre: c.empleado.nombre, documento: c.empleado.documento, area: c.empleado.area, dias: c.dias, valor: valores?.[c.empleado.id] })),
      etiquetas,
      aviso: t("comun.apoyo"),
      ajustes,
    });
    return new Response(datos, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${t("excel.archivo")}-${desde}-${hasta}.xlsx"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[asistencia] reporte Excel:", error instanceof Error ? error.message : error);
    return new Response("No se pudo generar el reporte", { status: 500 });
  }
}
