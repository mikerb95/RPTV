import "server-only";
import { and, count, desc, eq, ilike, inArray, isNull, or, type SQL } from "drizzle-orm";
import { db, dbConfigured } from "@/db";
import { solicitudes, type Solicitud } from "@/db/schema/sitio";
import { usuarios } from "@/db/schema/auth";

export const ESTADOS = ["nueva", "en_gestion", "respondida", "descartada"] as const;
export const TIPOS = ["cotizacion", "hoja_de_vida", "agencia", "academia", "otro"] as const;
export type EstadoSolicitud = (typeof ESTADOS)[number];
export type TipoSolicitud = (typeof TIPOS)[number];

/** Tope de filas que trae la bandeja; la tabla pagina en el cliente. Con más, se pide filtrar. */
export const LIMITE = 500;

export type Filtros = { estado?: EstadoSolicitud; tipo?: TipoSolicitud; q?: string; asignado?: "yo" | "nadie" };

export function leerFiltros(sp: Record<string, string | string[] | undefined>): Filtros {
  const uno = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? undefined;
  const estado = uno("estado");
  const tipo = uno("tipo");
  const asignado = uno("asignado");
  const q = uno("q")?.trim().slice(0, 120);
  return {
    estado: (ESTADOS as readonly string[]).includes(estado ?? "") ? (estado as EstadoSolicitud) : undefined,
    tipo: (TIPOS as readonly string[]).includes(tipo ?? "") ? (tipo as TipoSolicitud) : undefined,
    asignado: asignado === "yo" || asignado === "nadie" ? asignado : undefined,
    q: q || undefined,
  };
}

function condiciones(f: Filtros, userId: string, incluirEstado = true) {
  const c: SQL[] = [];
  if (incluirEstado && f.estado) c.push(eq(solicitudes.estado, f.estado));
  if (f.tipo) c.push(eq(solicitudes.tipo, f.tipo));
  if (f.asignado === "yo") c.push(eq(solicitudes.asignadoA, userId));
  if (f.asignado === "nadie") c.push(isNull(solicitudes.asignadoA));
  if (f.q) {
    const patron = `%${f.q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    c.push(or(ilike(solicitudes.nombre, patron), ilike(solicitudes.email, patron), ilike(solicitudes.empresa, patron), ilike(solicitudes.asunto, patron))!);
  }
  return c.length ? and(...c) : undefined;
}

export type ResultadoBandeja =
  | { ok: true; filas: Solicitud[]; conteos: Record<EstadoSolicitud, number>; truncado: boolean }
  | { ok: false; motivo: "sin-base" | "error" };

/** Solicitudes filtradas (más recientes primero) y conteo por estado con los demás filtros aplicados. */
export async function listarSolicitudes(f: Filtros, userId: string): Promise<ResultadoBandeja> {
  if (!dbConfigured) return { ok: false, motivo: "sin-base" };
  try {
    const [filas, porEstado] = await Promise.all([
      db.select().from(solicitudes).where(condiciones(f, userId)).orderBy(desc(solicitudes.createdAt)).limit(LIMITE + 1),
      db.select({ estado: solicitudes.estado, n: count() }).from(solicitudes).where(condiciones(f, userId, false)).groupBy(solicitudes.estado),
    ]);
    const conteos = Object.fromEntries(ESTADOS.map((e) => [e, 0])) as Record<EstadoSolicitud, number>;
    for (const r of porEstado) conteos[r.estado] = Number(r.n);
    return { ok: true, filas: filas.slice(0, LIMITE), conteos, truncado: filas.length > LIMITE };
  } catch (error) {
    console.error("[solicitudes] no se pudo listar:", error instanceof Error ? error.message : error);
    return { ok: false, motivo: "error" };
  }
}

export async function obtenerSolicitud(id: string): Promise<Solicitud | null> {
  if (!dbConfigured || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const [fila] = await db.select().from(solicitudes).where(eq(solicitudes.id, id)).limit(1);
    return fila ?? null;
  } catch {
    return null;
  }
}

export type Responsable = { id: string; name: string };

/** Personas a las que se puede asignar una solicitud: cuentas activas de admin y producción. */
export async function listarResponsables(): Promise<Responsable[]> {
  if (!dbConfigured) return [];
  try {
    return await db
      .select({ id: usuarios.id, name: usuarios.name })
      .from(usuarios)
      .where(and(eq(usuarios.activo, true), inArray(usuarios.rol, ["admin", "produccion"])))
      .orderBy(usuarios.name);
  } catch {
    return [];
  }
}

/** Nuevas sin atender, para el inicio del panel. null si no hay datos. */
export async function contarNuevas(): Promise<number | null> {
  if (!dbConfigured) return null;
  try {
    const [r] = await db.select({ n: count() }).from(solicitudes).where(eq(solicitudes.estado, "nueva"));
    return Number(r?.n ?? 0);
  } catch {
    return null;
  }
}

export async function ultimasSolicitudes(n = 5): Promise<Solicitud[] | null> {
  if (!dbConfigured) return null;
  try {
    return await db.select().from(solicitudes).orderBy(desc(solicitudes.createdAt)).limit(n);
  } catch {
    return null;
  }
}
