import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { and, count, countDistinct, eq, gte, sql } from "drizzle-orm";
import { db, dbConfigured } from "@/db";
import { empleados, jornadas, marcaciones } from "@/db/schema/asistencia";
import { requireUser } from "@/lib/auth/guard";
import { menuPara, ROLES_SOLICITUDES } from "@/lib/auth/roles";
import { TableroInicio } from "@/components/panel/shell/TableroInicio";
import { contarNuevas, ultimasSolicitudes } from "./solicitudes/_datos";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.meta.inicio" });
  return { title: t("title"), description: t("description") };
}

/**
 * Indicadores de asistencia del día (módulo del Agente 3). Si las tablas aún no existen o no hay
 * empleados cargados, devuelve null y el tablero muestra "pendiente de datos".
 */
async function indicadoresAsistencia(): Promise<{ presentes: number | null; activos: number | null; alertas: number | null }> {
  const vacio = { presentes: null, activos: null, alertas: null };
  if (!dbConfigured) return vacio;
  try {
    const inicioHoy = sql`(date_trunc('day', now() at time zone 'America/Bogota') at time zone 'America/Bogota')`;
    const haceUnaSemana = sql`((now() at time zone 'America/Bogota')::date - 7)`;
    const [[act], [pres], [ale]] = await Promise.all([
      db.select({ n: count() }).from(empleados).where(eq(empleados.activo, true)),
      db
        .select({ n: countDistinct(marcaciones.empleadoId) })
        .from(marcaciones)
        .where(and(gte(marcaciones.instante, inicioHoy), eq(marcaciones.anulada, false))),
      db
        .select({ n: count() })
        .from(jornadas)
        .where(and(gte(jornadas.fecha, haceUnaSemana), sql`jsonb_array_length(${jornadas.alertas}) > 0`)),
    ]);
    const activos = Number(act?.n ?? 0);
    if (activos === 0) return vacio;
    return { presentes: Number(pres?.n ?? 0), activos, alertas: Number(ale?.n ?? 0) };
  } catch {
    return vacio;
  }
}

export default async function PanelInicioPage({ params }: PageProps<"/[locale]/panel">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireUser();
  const menu = menuPara(user.rol);
  const verSolicitudes = ROLES_SOLICITUDES.includes(user.rol);
  // Los indicadores se ven con el mismo permiso que el tablero de asistencia (incluye producción, en lectura).
  const verAsistencia = menu.some((e) => e.href === "/panel/asistencia");

  const [nuevas, ultimas, asistencia] = await Promise.all([
    verSolicitudes ? contarNuevas() : Promise.resolve(null),
    verSolicitudes ? ultimasSolicitudes(5) : Promise.resolve(null),
    verAsistencia ? indicadoresAsistencia() : Promise.resolve({ presentes: null, activos: null, alertas: null }),
  ]);

  return (
    <TableroInicio
      datos={{
        nombre: user.name,
        verSolicitudes,
        verAsistencia,
        nuevas,
        ultimas,
        ...asistencia,
        accesos: menu.filter((e) => e.href !== "/panel"),
      }}
    />
  );
}
