import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { forbidden } from "next/navigation";
import { getLocale } from "next-intl/server";
import { db, dbConfigured } from "@/db";
import { auditoria } from "@/db/schema/auth";
import { redirect } from "@/i18n/navigation";
import { getAuth } from "./server";

/**
 * CONTRATO entre el Agente 4 (dueño, implementa) y el Agente 3 (usa).
 * Las firmas no cambian; el cuerpo lo reemplaza el Agente 4 con Better Auth.
 */
export type Rol = "admin" | "talento_humano" | "produccion" | "empleado";

export type SessionUser = { id: string; name: string; email: string; rol: Rol; empleadoId: string | null };

const ROLES_VALIDOS: readonly string[] = ["admin", "talento_humano", "produccion", "empleado"];

/** Una sola consulta de sesión por petición, aunque layout, página y acciones la pidan varias veces. */
const sesionActual = cache(async (): Promise<(SessionUser & { debeCambiarClave: boolean }) | null> => {
  if (!dbConfigured) return null;
  try {
    const sesion = await getAuth().api.getSession({ headers: await headers() });
    if (!sesion) return null;
    const u = sesion.user as typeof sesion.user & { rol?: unknown; empleadoId?: unknown; activo?: unknown; debeCambiarClave?: unknown };
    if (u.activo === false) return null;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      rol: typeof u.rol === "string" && ROLES_VALIDOS.includes(u.rol) ? (u.rol as Rol) : "empleado",
      empleadoId: typeof u.empleadoId === "string" && u.empleadoId ? u.empleadoId : null,
      debeCambiarClave: u.debeCambiarClave === true,
    };
  } catch (error) {
    // Los errores internos de Next (render dinámico, redirect) traen digest: se relanzan.
    if (error && typeof error === "object" && "digest" in error) throw error;
    // Base sin tablas o caída: se comporta como "sin sesión" en vez de romper la página.
    console.error("[auth] no se pudo leer la sesión:", error instanceof Error ? error.message : error);
    return null;
  }
});

/** Devuelve el usuario o redirige a /ingresar. Si pasa `roles` y el rol no está, responde 403 (forbidden()). */
export async function requireUser(opts?: { roles?: Rol[] }): Promise<SessionUser> {
  const user = await sesionActual();
  if (!user) {
    const locale = await getLocale();
    return redirect({ href: "/ingresar", locale });
  }
  if (opts?.roles && !opts.roles.includes(user.rol)) {
    // forbidden() exige experimental.authInterrupts en next.config. Mientras no esté, se vuelve al inicio del panel.
    if (process.env.__NEXT_EXPERIMENTAL_AUTH_INTERRUPTS) forbidden();
    const locale = await getLocale();
    return redirect({ href: "/panel", locale });
  }
  return user;
}

/** Igual que requireUser pero devuelve null en vez de redirigir (para piezas opcionales). */
export async function getUser(): Promise<SessionUser | null> {
  return sesionActual();
}

/** true si la sesión actual entró con una contraseña temporal que todavía no ha cambiado. */
export async function claveTemporalPendiente(): Promise<boolean> {
  return (await sesionActual())?.debeCambiarClave ?? false;
}

/** Registra una acción sensible en la bitácora de auditoría (quién, qué, cuándo, sobre qué). */
export async function audit(entry: { userId: string; accion: string; entidad: string; entidadId?: string; detalle?: unknown }): Promise<void> {
  if (!dbConfigured) return;
  try {
    await db.insert(auditoria).values({
      userId: entry.userId,
      accion: entry.accion,
      entidad: entry.entidad,
      entidadId: entry.entidadId ?? null,
      detalle: entry.detalle ?? null,
    });
  } catch (error) {
    // La bitácora nunca tumba la acción principal, pero el fallo queda en los registros del servidor.
    console.error("[auditoria] no se pudo registrar:", entry.accion, error instanceof Error ? error.message : error);
  }
}
