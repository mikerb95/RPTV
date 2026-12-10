import "server-only";
import { and, asc, desc, eq, gte, inArray, lte } from "drizzle-orm";
import { db, dbConfigured } from "@/db";
import {
  empleados,
  festivos,
  horarios,
  importaciones,
  marcaciones,
  novedades,
  parametrosLegales,
  type Empleado,
  type Horario,
} from "@/db/schema/asistencia";
import type { SessionUser } from "@/lib/auth/guard";
import { calcularPeriodo, type HorarioCalculo, type JornadaCalculada } from "./calculo/jornada";
import { CLAVES_PARAMETRO, type ClaveParametro, type VigenciaParametro } from "./calculo/parametros";
import { fechaLocal, instanteBogota, sumarDias, type FechaISO } from "./calculo/tiempo";
import { alcanceDe, veEmpleado, type Alcance } from "./permisos";

/**
 * Acceso a datos del módulo. Cada lectura devuelve `{ ok: false, motivo }` en vez de lanzar cuando la base
 * no está configurada o las tablas aún no existen, para que la página muestre un estado vacío claro.
 */
export type Resultado<T> = { ok: true; datos: T } | { ok: false; motivo: "sinBase" | "error" };

export async function seguro<T>(fn: () => Promise<T>): Promise<Resultado<T>> {
  if (!dbConfigured) return { ok: false, motivo: "sinBase" };
  try {
    return { ok: true, datos: await fn() };
  } catch (error) {
    console.error("[asistencia] consulta fallida:", error instanceof Error ? error.message : error);
    return { ok: false, motivo: "error" };
  }
}

export const hoyBogota = (): FechaISO => fechaLocal(new Date());
/** Hora del servidor en milisegundos (fuera del render para la regla de pureza). */
export const ahoraMs = (): number => Date.now();

/** Instante de inicio de una fecha local de Bogotá. */
export function inicioFecha(f: FechaISO): Date {
  const [y, m, d] = f.split("-").map(Number);
  return instanteBogota(y, m, d);
}

export function horarioCalculo(h: Horario | null | undefined): HorarioCalculo | null {
  if (!h) return null;
  return {
    horaEntrada: h.horaEntrada,
    horaSalida: h.horaSalida,
    cruzaMedianoche: h.cruzaMedianoche,
    diasSemana: h.diasSemana,
    minutosDescanso: h.minutosDescanso,
    toleranciaMinutos: h.toleranciaMinutos,
  };
}

export async function alcanceUsuario(user: SessionUser): Promise<Alcance> {
  let area: string | null = null;
  if (user.rol === "produccion" && user.empleadoId && dbConfigured) {
    try {
      const [e] = await db.select({ area: empleados.area }).from(empleados).where(eq(empleados.id, user.empleadoId));
      area = e?.area ?? null;
    } catch {
      area = null;
    }
  }
  return alcanceDe(user, area);
}

export type EmpleadoConHorario = Empleado & { horario: Horario | null };

export async function listarEmpleados(alcance: Alcance, opciones: { inactivos?: boolean } = {}): Promise<EmpleadoConHorario[]> {
  const filas = await db
    .select({ e: empleados, h: horarios })
    .from(empleados)
    .leftJoin(horarios, eq(empleados.horarioId, horarios.id))
    .where(opciones.inactivos ? undefined : eq(empleados.activo, true))
    .orderBy(asc(empleados.nombre));
  return filas.map((f) => ({ ...f.e, horario: f.h })).filter((e) => veEmpleado(alcance, e));
}

export async function obtenerEmpleado(id: string): Promise<EmpleadoConHorario | null> {
  const [f] = await db.select({ e: empleados, h: horarios }).from(empleados).leftJoin(horarios, eq(empleados.horarioId, horarios.id)).where(eq(empleados.id, id));
  return f ? { ...f.e, horario: f.h } : null;
}

export async function listarHorarios(): Promise<Horario[]> {
  return db.select().from(horarios).orderBy(asc(horarios.nombre));
}

export async function ajustesFestivos(): Promise<{ adicionales: FechaISO[]; excluidos: FechaISO[]; filas: { fecha: string; nombre: string; tipo: string }[] }> {
  const filas = await db.select().from(festivos).orderBy(asc(festivos.fecha));
  return {
    adicionales: filas.filter((f) => f.tipo === "adicional").map((f) => f.fecha),
    excluidos: filas.filter((f) => f.tipo === "excluido").map((f) => f.fecha),
    filas: filas.map((f) => ({ fecha: f.fecha, nombre: f.nombre, tipo: f.tipo })),
  };
}

export async function ajustesParametros(): Promise<(VigenciaParametro & { id: string })[]> {
  const filas = await db.select().from(parametrosLegales).orderBy(asc(parametrosLegales.clave), asc(parametrosLegales.vigenteDesde));
  return filas
    .filter((f) => (CLAVES_PARAMETRO as string[]).includes(f.clave))
    .map((f) => ({ id: f.id, clave: f.clave as ClaveParametro, valor: Number(f.valor), desde: f.vigenteDesde, fuente: f.fuente ?? "" }));
}

export type CalculoEmpleado = { empleado: EmpleadoConHorario; dias: JornadaCalculada[] };

/**
 * Calcula en vivo las jornadas de varios empleados (con marcaciones no anuladas, novedades aprobadas,
 * festivos y parámetros de la base). Trae un día antes y uno después para turnos que cruzan la medianoche.
 */
export async function calcularEmpleados(lista: EmpleadoConHorario[], desde: FechaISO, hasta: FechaISO): Promise<CalculoEmpleado[]> {
  if (lista.length === 0) return [];
  const ids = lista.map((e) => e.id);
  const [marcas, novs, fest, params] = await Promise.all([
    db
      .select({ empleadoId: marcaciones.empleadoId, instante: marcaciones.instante, tipo: marcaciones.tipo })
      .from(marcaciones)
      .where(
        and(
          inArray(marcaciones.empleadoId, ids),
          eq(marcaciones.anulada, false),
          gte(marcaciones.instante, inicioFecha(sumarDias(desde, -7))),
          lte(marcaciones.instante, inicioFecha(sumarDias(hasta, 8))),
        ),
      )
      .orderBy(asc(marcaciones.instante)),
    db
      .select()
      .from(novedades)
      .where(and(inArray(novedades.empleadoId, ids), lte(novedades.desde, sumarDias(hasta, 7)), gte(novedades.hasta, sumarDias(desde, -7)))),
    ajustesFestivos(),
    ajustesParametros(),
  ]);
  return lista.map((empleado) => ({
    empleado,
    dias: calcularPeriodo({
      desde,
      hasta,
      horario: horarioCalculo(empleado.horario),
      marcaciones: marcas.filter((m) => m.empleadoId === empleado.id),
      novedades: novs.filter((n) => n.empleadoId === empleado.id).map((n) => ({ desde: n.desde, hasta: n.hasta, tipo: n.tipo, estado: n.estado })),
      festivosAjustes: fest,
      parametros: params,
    }),
  }));
}

export async function marcacionesDe(empleadoId: string, desde: FechaISO, hasta: FechaISO) {
  return db
    .select()
    .from(marcaciones)
    .where(and(eq(marcaciones.empleadoId, empleadoId), gte(marcaciones.instante, inicioFecha(desde)), lte(marcaciones.instante, inicioFecha(sumarDias(hasta, 1)))))
    .orderBy(asc(marcaciones.instante));
}

export async function ultimasMarcaciones(empleadoId: string, n = 6) {
  return db.select().from(marcaciones).where(and(eq(marcaciones.empleadoId, empleadoId), eq(marcaciones.anulada, false))).orderBy(desc(marcaciones.instante)).limit(n);
}

export async function listarNovedades(alcance: Alcance, filtro: { estado?: "pendiente" | "aprobada" | "rechazada" } = {}) {
  if (alcance.tipo === "propio" && !alcance.empleadoId) return [];
  const filas = await db
    .select({ n: novedades, nombre: empleados.nombre, area: empleados.area })
    .from(novedades)
    .innerJoin(empleados, eq(novedades.empleadoId, empleados.id))
    .where(
      and(
        filtro.estado ? eq(novedades.estado, filtro.estado) : undefined,
        // El filtro por persona va en SQL para que el tope de 300 no le esconda a nadie sus propias novedades.
        alcance.tipo === "propio" ? eq(novedades.empleadoId, alcance.empleadoId!) : undefined,
      ),
    )
    .orderBy(desc(novedades.desde))
    .limit(300);
  return filas.filter((f) => veEmpleado(alcance, { id: f.n.empleadoId, area: f.area })).map((f) => ({ ...f.n, nombre: f.nombre }));
}

export async function importacionesRecientes(n = 8) {
  return db.select().from(importaciones).orderBy(desc(importaciones.createdAt)).limit(n);
}

export async function codigosReloj(): Promise<{ id: string; nombre: string; documento: string; codigoReloj: string | null }[]> {
  return db.select({ id: empleados.id, nombre: empleados.nombre, documento: empleados.documento, codigoReloj: empleados.codigoReloj }).from(empleados).orderBy(asc(empleados.nombre));
}
