import type { Rol } from "@/lib/auth/guard";
import { ROLES_ASISTENCIA } from "@/lib/auth/roles";

/**
 * Quién ve y hace qué en el módulo de asistencia.
 * - admin y talento_humano: todo.
 * - produccion y empleado: marcar y novedades, solo lo suyo (decisión de coordinación, alineada con el menú
 *   de src/lib/auth/roles.ts). El alcance "area" queda listo por si producción llega a ver a su equipo.
 */
export const ROLES_GESTION: Rol[] = [...ROLES_ASISTENCIA];
/** Tablero, empleados, reportes y Excel. Hoy igual a gestión; producción se puede sumar aquí. */
export const ROLES_LECTURA: Rol[] = [...ROLES_ASISTENCIA, "produccion"];
export const ROLES_TODOS: Rol[] = ["admin", "talento_humano", "produccion", "empleado"];

export type Alcance =
  | { tipo: "todos" }
  | { tipo: "area"; area: string | null; empleadoId: string | null }
  | { tipo: "propio"; empleadoId: string | null };

export function alcanceDe(user: { rol: Rol; empleadoId: string | null }, areaPropia: string | null): Alcance {
  if (ROLES_GESTION.includes(user.rol)) return { tipo: "todos" };
  if (user.rol === "produccion" && ROLES_LECTURA.includes("produccion")) return { tipo: "area", area: areaPropia, empleadoId: user.empleadoId };
  return { tipo: "propio", empleadoId: user.empleadoId };
}

export function veEmpleado(alcance: Alcance, e: { id: string; area: string | null }): boolean {
  if (alcance.tipo === "todos") return true;
  if (alcance.tipo === "area") return e.id === alcance.empleadoId || (alcance.area !== null && e.area === alcance.area);
  return e.id === alcance.empleadoId;
}

export const puedeGestionar = (rol: Rol) => ROLES_GESTION.includes(rol);
