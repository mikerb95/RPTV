import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { dbConfigured } from "@/db";
import { alcanceUsuario, calcularEmpleados, horarioCalculo, hoyBogota, listarEmpleados } from "@/lib/asistencia/datos";
import { tieneInconsistencias } from "@/lib/asistencia/calculo/jornada";
import { minutosLocales, sumarDias } from "@/lib/asistencia/calculo/tiempo";
import { estadoTablero, jornadaCerrada, jornadaDelTablero, resumenTablero } from "@/lib/asistencia/tablero";
import { empleadoAVista } from "@/lib/asistencia/vista";
import { requireUser, type SessionUser } from "@/lib/auth/guard";
import { menuPara, ROLES_SOLICITUDES } from "@/lib/auth/roles";
import { TableroInicio } from "@/components/panel/shell/TableroInicio";
import { contarNuevas, ultimasSolicitudes } from "./solicitudes/_datos";

export async function generateMetadata({ params }: PageProps<"/[locale]/panel">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "panel.meta.inicio" });
  return { title: t("title"), description: t("description") };
}

/**
 * Indicadores de asistencia del día. Usa el mismo cálculo que el tablero de asistencia (turnos nocturnos
 * incluidos) para que las dos pantallas den la misma cifra. Si no hay tablas o empleados, devuelve null.
 */
async function indicadoresAsistencia(user: SessionUser): Promise<{ presentes: number | null; activos: number | null; alertas: number | null }> {
  const vacio = { presentes: null, activos: null, alertas: null };
  if (!dbConfigured) return vacio;
  try {
    const hoy = hoyBogota();
    const ahoraMin = minutosLocales(new Date());
    const lista = await listarEmpleados(await alcanceUsuario(user));
    if (lista.length === 0) return vacio;
    // Últimos 7 días en vivo y con el alcance del usuario: jornadas terminadas con alguna inconsistencia real.
    const calculos = await calcularEmpleados(lista, sumarDias(hoy, -6), hoy);
    const alertas = calculos.reduce(
      (n, { empleado, dias }) => n + dias.filter((d) => jornadaCerrada(d, horarioCalculo(empleado.horario), ahoraMin) && tieneInconsistencias(d)).length,
      0,
    );
    const estados = calculos.flatMap(({ empleado, dias }) => {
      const horario = empleadoAVista(empleado, false).horario;
      const d = jornadaDelTablero(dias, horario, hoy, ahoraMin);
      return d ? [estadoTablero(d, horario, ahoraMin)] : [];
    });
    const { presentes, conTurno } = resumenTablero(estados);
    return { presentes, activos: conTurno, alertas };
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
    verAsistencia ? indicadoresAsistencia(user) : Promise.resolve({ presentes: null, activos: null, alertas: null }),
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
