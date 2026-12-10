import "server-only";

/**
 * CONTRATO entre el Agente 4 (dueño, implementa) y el Agente 3 (usa).
 * Las firmas no cambian; el cuerpo lo reemplaza el Agente 4 con Better Auth.
 */
export type Rol = "admin" | "talento_humano" | "produccion" | "empleado";

export type SessionUser = { id: string; name: string; email: string; rol: Rol; empleadoId: string | null };

/** Devuelve el usuario o redirige a /ingresar. Si pasa `roles` y el rol no está, responde 403 (forbidden()). */
export async function requireUser(_opts?: { roles?: Rol[] }): Promise<SessionUser> {
  throw new Error("requireUser: pendiente de implementar por el Agente 4");
}

/** Igual que requireUser pero devuelve null en vez de redirigir (para piezas opcionales). */
export async function getUser(): Promise<SessionUser | null> {
  return null;
}

/** Registra una acción sensible en la bitácora de auditoría (quién, qué, cuándo, sobre qué). */
export async function audit(_entry: { userId: string; accion: string; entidad: string; entidadId?: string; detalle?: unknown }): Promise<void> {}
