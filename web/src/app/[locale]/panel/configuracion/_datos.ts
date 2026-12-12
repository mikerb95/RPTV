import "server-only";
import { and, desc, eq, gte, lt, sql, type SQL } from "drizzle-orm";
import { db, dbConfigured } from "@/db";
import { auditoria, bloqueosAcceso, usuarios } from "@/db/schema/auth";
import { empleados } from "@/db/schema/asistencia";
import type { Rol } from "@/lib/auth/guard";

export type FilaUsuario = {
  id: string;
  name: string;
  email: string;
  rol: Rol;
  activo: boolean;
  empleadoId: string | null;
  ultimoAcceso: Date | null;
  createdAt: Date;
  /** Entró con una contraseña temporal y aún no la cambia. */
  debeCambiarClave: boolean;
  /** Hasta cuándo está bloqueado el acceso por intentos fallidos (null si no lo está). */
  bloqueadoHasta: Date | null;
};

export async function listarUsuarios(): Promise<FilaUsuario[] | null> {
  if (!dbConfigured) return null;
  try {
    return await db
      .select({
        id: usuarios.id,
        name: usuarios.name,
        email: usuarios.email,
        rol: usuarios.rol,
        activo: usuarios.activo,
        empleadoId: usuarios.empleadoId,
        ultimoAcceso: usuarios.ultimoAcceso,
        createdAt: usuarios.createdAt,
        debeCambiarClave: usuarios.debeCambiarClave,
        bloqueadoHasta: bloqueosAcceso.bloqueadoHasta,
      })
      .from(usuarios)
      // Mismo formato de clave que claveBloqueo() en src/lib/auth/bloqueo.ts.
      .leftJoin(bloqueosAcceso, and(eq(bloqueosAcceso.clave, sql`'correo:' || ${usuarios.email}`), sql`${bloqueosAcceso.bloqueadoHasta} > now()`))
      .orderBy(desc(usuarios.activo), usuarios.name);
  } catch (error) {
    console.error("[configuracion] no se pudo listar usuarios:", error instanceof Error ? error.message : error);
    return null;
  }
}

export type OpcionEmpleado = { id: string; nombre: string; documento: string };

/** Fichas del módulo de asistencia para vincular una cuenta. Vacío si el módulo aún no tiene datos. */
export async function listarEmpleados(): Promise<OpcionEmpleado[]> {
  if (!dbConfigured) return [];
  try {
    return await db
      .select({ id: empleados.id, nombre: empleados.nombre, documento: empleados.documento })
      .from(empleados)
      .where(eq(empleados.activo, true))
      .orderBy(empleados.nombre)
      .limit(1000);
  } catch {
    return [];
  }
}

export type FiltrosBitacora = { entidad?: string; usuario?: string; desde?: string; hasta?: string };

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export function leerFiltrosBitacora(sp: Record<string, string | string[] | undefined>): FiltrosBitacora {
  const uno = (k: string) => {
    const v = Array.isArray(sp[k]) ? sp[k][0] : sp[k];
    return v?.trim().slice(0, 64) || undefined;
  };
  const desde = uno("desde");
  const hasta = uno("hasta");
  return { entidad: uno("entidad"), usuario: uno("usuario"), desde: desde && FECHA.test(desde) ? desde : undefined, hasta: hasta && FECHA.test(hasta) ? hasta : undefined };
}

export type FilaBitacora = { id: string; createdAt: Date; accion: string; entidad: string; entidadId: string | null; detalle: unknown; userId: string | null; nombre: string | null };

export const LIMITE_BITACORA = 300;

/** Últimos registros de la bitácora con filtros. Las fechas se interpretan en hora de Bogotá. */
export async function listarBitacora(f: FiltrosBitacora): Promise<{ filas: FilaBitacora[]; entidades: string[] } | null> {
  if (!dbConfigured) return null;
  try {
    const c: SQL[] = [];
    if (f.entidad) c.push(eq(auditoria.entidad, f.entidad));
    if (f.usuario) c.push(eq(auditoria.userId, f.usuario));
    if (f.desde) c.push(gte(auditoria.createdAt, sql`(${f.desde}::date at time zone 'America/Bogota')`));
    if (f.hasta) c.push(lt(auditoria.createdAt, sql`((${f.hasta}::date + 1) at time zone 'America/Bogota')`));
    const [filas, ents] = await Promise.all([
      db
        .select({
          id: auditoria.id,
          createdAt: auditoria.createdAt,
          accion: auditoria.accion,
          entidad: auditoria.entidad,
          entidadId: auditoria.entidadId,
          detalle: auditoria.detalle,
          userId: auditoria.userId,
          nombre: usuarios.name,
        })
        .from(auditoria)
        .leftJoin(usuarios, eq(auditoria.userId, usuarios.id))
        .where(c.length ? and(...c) : undefined)
        .orderBy(desc(auditoria.createdAt))
        .limit(LIMITE_BITACORA),
      db.selectDistinct({ entidad: auditoria.entidad }).from(auditoria).orderBy(auditoria.entidad),
    ]);
    return { filas, entidades: ents.map((e) => e.entidad) };
  } catch (error) {
    console.error("[configuracion] no se pudo leer la bitácora:", error instanceof Error ? error.message : error);
    return null;
  }
}
