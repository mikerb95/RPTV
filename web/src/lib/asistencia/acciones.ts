"use server";

import { revalidatePath } from "next/cache";
import { and, desc, eq, gte } from "drizzle-orm";
import { z } from "zod";
import { db, dbConfigured } from "@/db";
import { empleados, festivos, horarios, importaciones, marcaciones, novedades, parametrosLegales } from "@/db/schema/asistencia";
import { audit, requireUser, type SessionUser } from "@/lib/auth/guard";
import { CLAVES_PARAMETRO } from "./calculo/parametros";
import { fechaLocal, instanteBogota, sumarDias } from "./calculo/tiempo";
import { recalcularJornadas } from "./recalcular";
import { ROLES_GESTION, ROLES_TODOS } from "./permisos";

/**
 * Server actions del módulo. Cada una autentica, autoriza por rol, valida con zod y deja auditoría en los
 * cambios sensibles. Devuelven claves de error que la interfaz traduce (panel.asistencia.errores.*).
 */
export type RespuestaAccion<T = undefined> = { ok: true; datos?: T } | { ok: false; error: string };

const FECHA = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const HORA = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const UUID = z.uuid();

function revalidar() {
  revalidatePath("/[locale]/panel", "layout");
}

async function conBase<T>(fn: () => Promise<RespuestaAccion<T>>): Promise<RespuestaAccion<T>> {
  if (!dbConfigured) return { ok: false, error: "sinBase" };
  try {
    return await fn();
  } catch (error) {
    // Los redirect y forbidden de Next se propagan.
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[asistencia] acción fallida:", error instanceof Error ? error.message : error);
    return { ok: false, error: "inesperado" };
  }
}

/** "2026-12-09T08:05" en hora de Bogotá a instante. */
function instanteLocal(fecha: string, hora: string): Date {
  const [y, m, d] = fecha.split("-").map(Number);
  const [h, mi] = hora.split(":").map(Number);
  return instanteBogota(y, m, d, h, mi);
}

// ---------------------------------------------------------------- Marcación web

/** Marca entrada o salida con la hora del servidor. El tipo se alterna según la última marcación (16 h). */
export async function marcarWeb(): Promise<RespuestaAccion<{ tipo: "entrada" | "salida"; instante: string }>> {
  const user = await requireUser({ roles: ROLES_TODOS });
  return conBase(async () => {
    if (!user.empleadoId) return { ok: false, error: "sinFicha" };
    const [ficha] = await db.select({ activo: empleados.activo }).from(empleados).where(eq(empleados.id, user.empleadoId));
    if (!ficha?.activo) return { ok: false, error: "sinFicha" };
    const ahora = new Date();
    const [ultima] = await db
      .select()
      .from(marcaciones)
      .where(and(eq(marcaciones.empleadoId, user.empleadoId), eq(marcaciones.anulada, false), gte(marcaciones.instante, new Date(ahora.getTime() - 16 * 3600_000))))
      .orderBy(desc(marcaciones.instante))
      .limit(1);
    if (ultima && ahora.getTime() - ultima.instante.getTime() < 60_000) return { ok: false, error: "muyPronto" };
    const tipo = ultima?.tipo === "entrada" ? "salida" : "entrada";
    await db.insert(marcaciones).values({ empleadoId: user.empleadoId, instante: ahora, tipo, origen: "web", dispositivo: "web", autorId: user.id });
    const hoy = fechaLocal(ahora);
    await recalcularJornadas([user.empleadoId], sumarDias(hoy, -1), hoy);
    revalidar();
    return { ok: true, datos: { tipo, instante: ahora.toISOString() } };
  });
}

// ---------------------------------------------------------------- Importación

const esquemaImportacion = z.object({
  nombreArchivo: z.string().min(1).max(200),
  hash: z.string().regex(/^[a-f0-9]{64}$/),
  formato: z.enum(["marcaciones", "primera_ultima"]),
  filasLeidas: z.number().int().min(0),
  duplicadasArchivo: z.number().int().min(0),
  errores: z.array(z.object({ fila: z.number().int(), mensaje: z.string().max(300) })).max(5000),
  /** [codigo, instante en ms, tipo 0 entrada / 1 salida / 2 desconocido, dispositivo] */
  marcaciones: z
    .array(z.tuple([z.string().min(1).max(40), z.number().int().min(Date.UTC(2000, 0, 1)), z.number().int().min(0).max(2), z.string().max(80).nullable()]))
    .min(1)
    .max(50_000),
  resoluciones: z.record(
    z.string(),
    z.discriminatedUnion("accion", [
      z.object({ accion: z.literal("asociar"), empleadoId: UUID }),
      z.object({ accion: z.literal("crear"), nombre: z.string().min(2).max(120), documento: z.string().min(3).max(30) }),
      z.object({ accion: z.literal("omitir") }),
    ]),
  ),
});
export type PayloadImportacion = z.infer<typeof esquemaImportacion>;

export async function confirmarImportacion(
  payload: PayloadImportacion,
): Promise<RespuestaAccion<{ importadas: number; duplicadas: number; omitidas: number; creados: number; importacionId: string }>> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaImportacion.safeParse(payload);
  if (!p.success) return { ok: false, error: "datosInvalidos" };
  const datos = p.data;
  return conBase(async () => {
    const [previa] = await db.select({ id: importaciones.id }).from(importaciones).where(eq(importaciones.hash, datos.hash));
    if (previa) return { ok: false, error: "archivoRepetido" };

    // Nada de marcaciones del futuro (más de 10 min de margen por relojes adelantados).
    if (datos.marcaciones.some(([, ms]) => ms > Date.now() + 10 * 60_000)) return { ok: false, error: "futuro" };

    const existentes = await db.select({ id: empleados.id, codigoReloj: empleados.codigoReloj, documento: empleados.documento }).from(empleados);
    const porCodigo = new Map(existentes.filter((e) => e.codigoReloj).map((e) => [e.codigoReloj!, e.id]));

    // Validar todas las resoluciones antes de escribir (la conexión HTTP de Neon no tiene transacciones).
    const pendientes = Object.entries(datos.resoluciones).filter(([codigo, r]) => !porCodigo.has(codigo) && r.accion !== "omitir");
    const docs = pendientes.flatMap(([, r]) => (r.accion === "crear" ? [r.documento] : []));
    const fichasAsociadas = pendientes.flatMap(([, r]) => (r.accion === "asociar" ? [r.empleadoId] : []));
    if (new Set(docs).size !== docs.length || new Set(fichasAsociadas).size !== fichasAsociadas.length) return { ok: false, error: "resolucionRepetida" };
    for (const id of fichasAsociadas) {
      const f = existentes.find((e) => e.id === id);
      if (!f) return { ok: false, error: "noEncontrado" };
      if (f.codigoReloj) return { ok: false, error: "codigoEnUso" };
    }
    for (const doc of docs) {
      const f = existentes.find((e) => e.documento === doc);
      if (f?.codigoReloj) return { ok: false, error: "codigoEnUso" };
    }

    let creados = 0;
    for (const [codigo, r] of pendientes) {
      if (r.accion === "asociar") {
        await db.update(empleados).set({ codigoReloj: codigo, updatedAt: new Date() }).where(eq(empleados.id, r.empleadoId));
        porCodigo.set(codigo, r.empleadoId);
      } else if (r.accion === "crear") {
        const ya = existentes.find((e) => e.documento === r.documento);
        if (ya) {
          await db.update(empleados).set({ codigoReloj: codigo, updatedAt: new Date() }).where(eq(empleados.id, ya.id));
          porCodigo.set(codigo, ya.id);
        } else {
          const [nuevo] = await db.insert(empleados).values({ nombre: r.nombre, documento: r.documento, codigoReloj: codigo }).returning({ id: empleados.id });
          porCodigo.set(codigo, nuevo.id);
          creados++;
        }
      }
    }

    const tipos = ["entrada", "salida", "desconocido"] as const;
    const validas = datos.marcaciones.filter(([codigo]) => porCodigo.has(codigo));
    const omitidas = datos.marcaciones.length - validas.length;
    const instantes = validas.map(([, ms]) => ms);
    const [imp] = await db
      .insert(importaciones)
      .values({
        nombreArchivo: datos.nombreArchivo,
        hash: datos.hash,
        formato: datos.formato,
        filasLeidas: datos.filasLeidas,
        filasError: datos.errores.length,
        errores: datos.errores,
        desde: instantes.length ? new Date(Math.min(...instantes)) : null,
        hasta: instantes.length ? new Date(Math.max(...instantes)) : null,
        creadoPor: user.id,
      })
      .returning({ id: importaciones.id });

    let importadas = 0;
    try {
      for (let i = 0; i < validas.length; i += 500) {
        const lote = validas.slice(i, i + 500).map(([codigo, ms, t, disp]) => ({
          empleadoId: porCodigo.get(codigo)!,
          instante: new Date(ms),
          tipo: tipos[t],
          origen: "reloj" as const,
          dispositivo: disp,
          importacionId: imp.id,
        }));
        const ins = await db.insert(marcaciones).values(lote).onConflictDoNothing().returning({ id: marcaciones.id });
        importadas += ins.length;
      }
    } catch (error) {
      // Sin transacción: se borra el registro de la importación para que el mismo archivo se pueda reintentar.
      // Las marcaciones que alcanzaron a entrar quedan (su importacionId pasa a null) y el reintento no las duplica.
      await db.delete(importaciones).where(eq(importaciones.id, imp.id));
      throw error;
    }
    const duplicadas = validas.length - importadas + datos.duplicadasArchivo;
    await db.update(importaciones).set({ filasValidas: importadas, filasDuplicadas: duplicadas }).where(eq(importaciones.id, imp.id));

    const afectados = [...new Set(validas.map(([c]) => porCodigo.get(c)!))];
    if (instantes.length) {
      await recalcularJornadas(afectados, fechaLocal(new Date(Math.min(...instantes))), fechaLocal(new Date(Math.max(...instantes))));
    }
    await audit({ userId: user.id, accion: "asistencia.importar", entidad: "asistencia_importaciones", entidadId: imp.id, detalle: { archivo: datos.nombreArchivo, importadas, duplicadas, omitidas, creados } });
    revalidar();
    return { ok: true, datos: { importadas, duplicadas, omitidas, creados, importacionId: imp.id } };
  });
}

// ---------------------------------------------------------------- Ajustes manuales

const esquemaAjuste = z.object({
  empleadoId: UUID,
  fecha: FECHA,
  hora: HORA,
  tipo: z.enum(["entrada", "salida"]),
  motivo: z.string().trim().min(5).max(300),
});

export async function agregarMarcacionManual(_prev: unknown, form: FormData): Promise<RespuestaAccion> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaAjuste.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: p.error.issues.some((i) => i.path[0] === "motivo") ? "motivoCorto" : "datosInvalidos" };
  const d = p.data;
  return conBase(async () => {
    const instante = instanteLocal(d.fecha, d.hora);
    if (instante.getTime() > Date.now() + 5 * 60_000) return { ok: false, error: "futuro" };
    const [ins] = await db
      .insert(marcaciones)
      .values({ empleadoId: d.empleadoId, instante, tipo: d.tipo, origen: "manual", motivo: d.motivo, autorId: user.id })
      .onConflictDoNothing()
      .returning({ id: marcaciones.id });
    if (!ins) return { ok: false, error: "yaExiste" };
    await audit({ userId: user.id, accion: "asistencia.marcacion.manual", entidad: "asistencia_marcaciones", entidadId: ins.id, detalle: d });
    await recalcularJornadas([d.empleadoId], sumarDias(d.fecha, -1), sumarDias(d.fecha, 1));
    revalidar();
    return { ok: true };
  });
}

const esquemaAnular = z.object({ id: UUID, motivo: z.string().trim().min(5).max(300) });

export async function anularMarcacion(_prev: unknown, form: FormData): Promise<RespuestaAccion> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaAnular.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: "motivoCorto" };
  return conBase(async () => {
    const [previa] = await db.select({ motivo: marcaciones.motivo }).from(marcaciones).where(eq(marcaciones.id, p.data.id));
    const motivo = previa?.motivo ? `${previa.motivo} | Anulada: ${p.data.motivo}` : `Anulada: ${p.data.motivo}`;
    const [m] = await db
      .update(marcaciones)
      .set({ anulada: true, anuladaPor: user.id, anuladaEn: new Date(), motivo: motivo.slice(0, 600) })
      .where(and(eq(marcaciones.id, p.data.id), eq(marcaciones.anulada, false)))
      .returning();
    if (!m) return { ok: false, error: "noEncontrado" };
    await audit({ userId: user.id, accion: "asistencia.marcacion.anular", entidad: "asistencia_marcaciones", entidadId: m.id, detalle: { motivo: p.data.motivo, instante: m.instante } });
    const f = fechaLocal(m.instante);
    await recalcularJornadas([m.empleadoId], sumarDias(f, -1), sumarDias(f, 1));
    revalidar();
    return { ok: true };
  });
}

// ---------------------------------------------------------------- Empleados y horarios

const vacioANull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const esquemaEmpleado = z.object({
  id: z.preprocess(vacioANull, UUID.nullable()),
  documento: z.string().trim().min(3).max(30),
  nombre: z.string().trim().min(2).max(120),
  cargo: z.preprocess(vacioANull, z.string().trim().max(120).nullable()),
  area: z.preprocess(vacioANull, z.string().trim().max(80).nullable()),
  tipoContrato: z.enum(["indefinido", "fijo", "obra_labor", "aprendizaje", "prestacion_servicios", "otro"]),
  salarioBase: z.preprocess(vacioANull, z.coerce.number().min(0).max(1_000_000_000).nullable()),
  codigoReloj: z.preprocess(vacioANull, z.string().trim().max(40).nullable()),
  horarioId: z.preprocess(vacioANull, UUID.nullable()),
  email: z.preprocess(vacioANull, z.email().nullable()),
  fechaIngreso: z.preprocess(vacioANull, FECHA.nullable()),
  activo: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
  autorizacionBiometricos: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
});

export async function guardarEmpleado(_prev: unknown, form: FormData): Promise<RespuestaAccion<{ id: string }>> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaEmpleado.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: "datosInvalidos" };
  const { id, autorizacionBiometricos, salarioBase, ...d } = p.data;
  return conBase(async () => {
    const valores = { ...d, salarioBase: salarioBase === null ? null : String(salarioBase), updatedAt: new Date() };
    try {
      if (id) {
        const [prev] = await db.select({ aut: empleados.autorizacionBiometricosEn }).from(empleados).where(eq(empleados.id, id));
        await db
          .update(empleados)
          .set({ ...valores, autorizacionBiometricosEn: autorizacionBiometricos ? (prev?.aut ?? new Date()) : null })
          .where(eq(empleados.id, id));
        await audit({ userId: user.id, accion: "asistencia.empleado.editar", entidad: "asistencia_empleados", entidadId: id, detalle: d });
        revalidar();
        return { ok: true, datos: { id } };
      }
      const [n] = await db
        .insert(empleados)
        .values({ ...valores, autorizacionBiometricosEn: autorizacionBiometricos ? new Date() : null })
        .returning({ id: empleados.id });
      await audit({ userId: user.id, accion: "asistencia.empleado.crear", entidad: "asistencia_empleados", entidadId: n.id, detalle: d });
      revalidar();
      return { ok: true, datos: { id: n.id } };
    } catch (error) {
      if (String((error as { cause?: { code?: string } })?.cause?.code ?? (error as { code?: string })?.code) === "23505") return { ok: false, error: "documentoRepetido" };
      throw error;
    }
  });
}

const esquemaHorario = z.object({
  id: z.preprocess(vacioANull, UUID.nullable()),
  nombre: z.string().trim().min(2).max(80),
  horaEntrada: HORA,
  horaSalida: HORA,
  minutosDescanso: z.coerce.number().int().min(0).max(240),
  toleranciaMinutos: z.coerce.number().int().min(0).max(120),
  diasSemana: z.array(z.coerce.number().int().min(0).max(6)).min(1),
});

export async function guardarHorario(_prev: unknown, form: FormData): Promise<RespuestaAccion> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaHorario.safeParse({ ...Object.fromEntries(form), diasSemana: form.getAll("diasSemana") });
  if (!p.success) return { ok: false, error: "datosInvalidos" };
  const { id, ...d } = p.data;
  const cruzaMedianoche = d.horaSalida <= d.horaEntrada;
  return conBase(async () => {
    if (id) await db.update(horarios).set({ ...d, cruzaMedianoche }).where(eq(horarios.id, id));
    else await db.insert(horarios).values({ ...d, cruzaMedianoche });
    await audit({ userId: user.id, accion: id ? "asistencia.horario.editar" : "asistencia.horario.crear", entidad: "asistencia_horarios", entidadId: id ?? undefined, detalle: d });
    revalidar();
    return { ok: true };
  });
}

// ---------------------------------------------------------------- Novedades

const esquemaNovedad = z
  .object({
    empleadoId: z.preprocess(vacioANull, UUID.nullable()),
    tipo: z.enum(["incapacidad", "vacaciones", "permiso", "licencia", "calamidad", "compensatorio", "otro"]),
    desde: FECHA,
    hasta: FECHA,
    soporte: z.preprocess(vacioANull, z.string().trim().max(200).nullable()),
    observaciones: z.preprocess(vacioANull, z.string().trim().max(500).nullable()),
  })
  .refine((v) => v.desde <= v.hasta, { path: ["hasta"] });

export async function crearNovedad(_prev: unknown, form: FormData): Promise<RespuestaAccion> {
  const user = await requireUser({ roles: ROLES_TODOS });
  const p = esquemaNovedad.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: p.error.issues.some((i) => i.path[0] === "hasta") ? "rangoInvalido" : "datosInvalidos" };
  const gestiona = ROLES_GESTION.includes(user.rol);
  // Quien no gestiona solo puede pedir novedades para sí mismo.
  const empleadoId = gestiona ? (p.data.empleadoId ?? user.empleadoId) : user.empleadoId;
  if (!empleadoId) return { ok: false, error: "sinFicha" };
  return conBase(async () => {
    const [n] = await db
      .insert(novedades)
      .values({ ...p.data, empleadoId, solicitadoPor: user.id, estado: "pendiente" })
      .returning({ id: novedades.id });
    await audit({ userId: user.id, accion: "asistencia.novedad.crear", entidad: "asistencia_novedades", entidadId: n.id, detalle: { ...p.data, empleadoId } });
    revalidar();
    return { ok: true };
  });
}

const esquemaRevision = z.object({ id: UUID, estado: z.enum(["aprobada", "rechazada"]) });

export async function revisarNovedad(_prev: unknown, form: FormData): Promise<RespuestaAccion> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaRevision.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: "datosInvalidos" };
  return conBase(async () => {
    const [n] = await db
      .update(novedades)
      .set({ estado: p.data.estado, revisadoPor: user.id, revisadoEn: new Date() })
      .where(and(eq(novedades.id, p.data.id), eq(novedades.estado, "pendiente")))
      .returning();
    if (!n) return { ok: false, error: "noEncontrado" };
    await audit({ userId: user.id, accion: `asistencia.novedad.${p.data.estado}`, entidad: "asistencia_novedades", entidadId: n.id });
    await recalcularJornadas([n.empleadoId], n.desde, n.hasta);
    revalidar();
    return { ok: true };
  });
}

// ---------------------------------------------------------------- Parámetros, festivos y recálculo

const esquemaParametro = z.object({
  clave: z.enum(CLAVES_PARAMETRO as [string, ...string[]]),
  valor: z.coerce.number().min(0).max(10_000),
  desde: FECHA,
  fuente: z.string().trim().min(3).max(200),
});

/** Rango válido de cada parámetro, para que un valor absurdo no rompa el motor. */
const RANGOS: Record<string, [number, number]> = {
  jornadaSemanalHoras: [1, 60],
  jornadaDiariaMaxHoras: [1, 16],
  inicioNocturno: [0, 1439],
  finNocturno: [0, 1439],
  recargoNocturno: [0, 3],
  extraDiurna: [0, 3],
  extraNocturna: [0, 3],
  recargoDominical: [0, 3],
  extrasDiariasMaxHoras: [0, 12],
  toleranciaDuplicadoMin: [0, 30],
  turnoMaxHoras: [4, 24],
};

export async function guardarParametro(_prev: unknown, form: FormData): Promise<RespuestaAccion> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaParametro.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: "datosInvalidos" };
  const d = p.data;
  const [min, max] = RANGOS[d.clave];
  if (d.valor < min || d.valor > max) return { ok: false, error: "fueraDeRango" };
  return conBase(async () => {
    await db
      .insert(parametrosLegales)
      .values({ clave: d.clave, valor: String(d.valor), vigenteDesde: d.desde, fuente: d.fuente, creadoPor: user.id })
      .onConflictDoUpdate({ target: [parametrosLegales.clave, parametrosLegales.vigenteDesde], set: { valor: String(d.valor), fuente: d.fuente, creadoPor: user.id } });
    await audit({ userId: user.id, accion: "asistencia.parametro", entidad: "asistencia_parametros", detalle: d });
    revalidar();
    return { ok: true };
  });
}

const esquemaFestivo = z.object({ fecha: FECHA, nombre: z.string().trim().min(2).max(120), tipo: z.enum(["adicional", "excluido"]) });

export async function guardarFestivo(_prev: unknown, form: FormData): Promise<RespuestaAccion> {
  const user = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaFestivo.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: "datosInvalidos" };
  return conBase(async () => {
    await db
      .insert(festivos)
      .values({ ...p.data, creadoPor: user.id })
      .onConflictDoUpdate({ target: festivos.fecha, set: { nombre: p.data.nombre, tipo: p.data.tipo, creadoPor: user.id } });
    await audit({ userId: user.id, accion: "asistencia.festivo", entidad: "asistencia_festivos", entidadId: p.data.fecha, detalle: p.data });
    revalidar();
    return { ok: true };
  });
}

const esquemaRecalculo = z.object({ desde: FECHA, hasta: FECHA }).refine((v) => v.desde <= v.hasta && sumarDias(v.desde, 92) >= v.hasta);

export async function recalcular(_prev: unknown, form: FormData): Promise<RespuestaAccion<{ jornadas: number }>> {
  const user: SessionUser = await requireUser({ roles: ROLES_GESTION });
  const p = esquemaRecalculo.safeParse(Object.fromEntries(form));
  if (!p.success) return { ok: false, error: "rangoInvalido" };
  return conBase(async () => {
    const n = await recalcularJornadas("todos", p.data.desde, p.data.hasta);
    await audit({ userId: user.id, accion: "asistencia.recalcular", entidad: "asistencia_jornadas", detalle: p.data });
    revalidar();
    return { ok: true, datos: { jornadas: n } };
  });
}
