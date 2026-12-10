import type { StaticPathname } from "@/i18n/routing";
import type { Rol } from "./guard";

/** Roles en orden de mayor a menor alcance. Seguro para cliente y servidor (sin datos sensibles). */
export const ROLES = ["admin", "talento_humano", "produccion", "empleado"] as const satisfies readonly Rol[];

export function esRol(valor: unknown): valor is Rol {
  return typeof valor === "string" && (ROLES as readonly string[]).includes(valor);
}

/** Nombre del icono de lucide-react que pinta el menú (se resuelve en el cliente). */
export type IconoMenu =
  | "inicio"
  | "asistencia"
  | "marcar"
  | "importar"
  | "empleados"
  | "novedades"
  | "reportes"
  | "solicitudes"
  | "configuracion";

export type EntradaMenu = { href: StaticPathname; clave: IconoMenu; roles: readonly Rol[] | "todos"; grupo: "general" | "personas" | "comercial" | "sistema" };

/**
 * Menú fijo del panel (contrato entre agentes) y quién ve cada entrada.
 * Ver una entrada no reemplaza la verificación: cada página llama requireUser({ roles }) con los mismos roles.
 */
export const MENU: readonly EntradaMenu[] = [
  { href: "/panel", clave: "inicio", roles: "todos", grupo: "general" },
  { href: "/panel/asistencia", clave: "asistencia", roles: ["admin", "talento_humano", "produccion"], grupo: "personas" },
  { href: "/panel/asistencia/marcar", clave: "marcar", roles: "todos", grupo: "personas" },
  { href: "/panel/asistencia/importar", clave: "importar", roles: ["admin", "talento_humano"], grupo: "personas" },
  { href: "/panel/empleados", clave: "empleados", roles: ["admin", "talento_humano", "produccion"], grupo: "personas" },
  { href: "/panel/novedades", clave: "novedades", roles: "todos", grupo: "personas" },
  { href: "/panel/reportes", clave: "reportes", roles: ["admin", "talento_humano", "produccion"], grupo: "personas" },
  { href: "/panel/solicitudes", clave: "solicitudes", roles: ["admin", "produccion"], grupo: "comercial" },
  { href: "/panel/configuracion", clave: "configuracion", roles: ["admin"], grupo: "sistema" },
];

/** Roles con acceso a la bandeja de solicitudes y a la configuración (los usan las páginas del Agente 4). */
export const ROLES_SOLICITUDES: Rol[] = ["admin", "produccion"];
export const ROLES_CONFIGURACION: Rol[] = ["admin"];
export const ROLES_ASISTENCIA: Rol[] = ["admin", "talento_humano"];

export function puedeVer(rol: Rol, entrada: EntradaMenu) {
  return entrada.roles === "todos" || entrada.roles.includes(rol);
}

export function menuPara(rol: Rol) {
  return MENU.filter((e) => puedeVer(rol, e));
}
