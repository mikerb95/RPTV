import type { Rol } from "@/lib/auth/guard";

/**
 * Quién ve y hace qué en el módulo de asistencia.
 * - admin y talento_humano: todo.
 * - produccion: lectura de su equipo (empleados de su misma área, según su ficha de empleado).
 * - empleado: solo lo suyo, marcar y pedir novedades.
 */
export const ROLES_GESTION: Rol[] = ["admin", "talento_humano"];
export const ROLES_LECTURA: Rol[] = ["admin", "talento_humano", "produccion"];
export const ROLES_TODOS: Rol[] = ["admin", "talento_humano", "produccion", "empleado"];

export type Alcance =
  | { tipo: "todos" }
  | { tipo: "area"; area: string | null; empleadoId: string | null }
  | { tipo: "propio"; empleadoId: string | null };

export function alcanceDe(user: { rol: Rol; empleadoId: string | null }, areaPropia: string | null): Alcance {
  if (ROLES_GESTION.includes(user.rol)) return { tipo: "todos" };
  if (user.rol === "produccion") return { tipo: "area", area: areaPropia, empleadoId: user.empleadoId };
  return { tipo: "propio", empleadoId: user.empleadoId };
}

export function veEmpleado(alcance: Alcance, e: { id: string; area: string | null }): boolean {
  if (alcance.tipo === "todos") return true;
  if (alcance.tipo === "area") return e.id === alcance.empleadoId || (alcance.area !== null && e.area === alcance.area);
  return e.id === alcance.empleadoId;
}

export const puedeGestionar = (rol: Rol) => ROLES_GESTION.includes(rol);
