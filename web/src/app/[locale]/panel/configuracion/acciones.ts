"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, dbConfigured } from "@/db";
import { usuarios } from "@/db/schema/auth";
import { audit, requireUser } from "@/lib/auth/guard";
import { ROLES, ROLES_CONFIGURACION } from "@/lib/auth/roles";
import { cambiarClave, cerrarSesiones, crearUsuario, MIN_CLAVE } from "@/lib/auth/usuarios";

export type EstadoCuenta = {
  ok?: boolean;
  error?: "datos" | "clave" | "existe" | "servicio" | "propio" | "propioClave" | "noEncontrada";
  campos?: string[];
  /** Lo que se envió, para no vaciar el formulario cuando hay un error. Nunca incluye la contraseña. */
  valores?: { name?: string; email?: string; rol?: string; empleadoId?: string };
};

function valoresDe(fd: FormData) {
  const v = (k: string) => String(fd.get(k) ?? "").slice(0, 254);
  return { name: v("name"), email: v("email"), rol: v("rol"), empleadoId: v("empleadoId") };
}

const empleadoId = z
  .string()
  .trim()
  .max(64)
  .optional()
  .transform((v) => v || null);

const esquemaCrear = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(254),
  rol: z.enum(ROLES),
  password: z.string().min(MIN_CLAVE).max(128),
  empleadoId,
});

function camposConError(e: z.ZodError) {
  return [...new Set(e.issues.map((i) => String(i.path[0])))];
}

export async function crearCuenta(_prev: EstadoCuenta, fd: FormData): Promise<EstadoCuenta> {
  const admin = await requireUser({ roles: ROLES_CONFIGURACION });
  const r = esquemaCrear.safeParse({
    name: fd.get("name"),
    email: String(fd.get("email") ?? "").trim().toLowerCase(),
    rol: fd.get("rol"),
    password: fd.get("password"),
    empleadoId: fd.get("empleadoId") ?? undefined,
  });
  if (!r.success) {
    const campos = camposConError(r.error);
    return { error: campos.length === 1 && campos[0] === "password" ? "clave" : "datos", campos, valores: valoresDe(fd) };
  }
  if (!dbConfigured) return { error: "servicio", valores: valoresDe(fd) };
  try {
    const id = await crearUsuario(db, { ...r.data, temporal: true });
    if (!id) return { error: "existe", campos: ["email"], valores: valoresDe(fd) };
    await audit({ userId: admin.id, accion: "usuario.crear", entidad: "usuario", entidadId: id, detalle: { email: r.data.email, rol: r.data.rol } });
  } catch (error) {
    console.error("[configuracion] no se pudo crear la cuenta:", error instanceof Error ? error.message : error);
    return { error: "servicio", valores: valoresDe(fd) };
  }
  revalidatePath("/[locale]/panel/configuracion", "page");
  return { ok: true };
}

const esquemaEditar = z.object({
  id: z.string().min(1).max(64),
  rol: z.enum(ROLES),
  activo: z.enum(["si", "no"]),
  empleadoId,
});

/** Cambia rol, estado y vínculo con la ficha de empleado. Un admin no puede quitarse a sí mismo el acceso. */
export async function editarCuenta(_prev: EstadoCuenta, fd: FormData): Promise<EstadoCuenta> {
  const admin = await requireUser({ roles: ROLES_CONFIGURACION });
  const r = esquemaEditar.safeParse({ id: fd.get("id"), rol: fd.get("rol"), activo: fd.get("activo"), empleadoId: fd.get("empleadoId") ?? undefined });
  if (!r.success) return { error: "datos", campos: camposConError(r.error) };
  const { id, rol, empleadoId: emp } = r.data;
  const activo = r.data.activo === "si";
  if (id === admin.id && (rol !== "admin" || !activo)) return { error: "propio" };
  if (!dbConfigured) return { error: "servicio" };
  try {
    const [antes] = await db.select({ rol: usuarios.rol, activo: usuarios.activo, empleadoId: usuarios.empleadoId }).from(usuarios).where(eq(usuarios.id, id)).limit(1);
    if (!antes) return { error: "noEncontrada" };
    await db.update(usuarios).set({ rol, activo, empleadoId: emp, updatedAt: new Date() }).where(eq(usuarios.id, id));
    if (!activo && antes.activo) await cerrarSesiones(db, id);
    const cambios: Record<string, { de: unknown; a: unknown }> = {};
    if (antes.rol !== rol) cambios.rol = { de: antes.rol, a: rol };
    if (antes.activo !== activo) cambios.activo = { de: antes.activo, a: activo };
    if (antes.empleadoId !== emp) cambios.empleadoId = { de: antes.empleadoId, a: emp };
    if (Object.keys(cambios).length) await audit({ userId: admin.id, accion: "usuario.editar", entidad: "usuario", entidadId: id, detalle: cambios });
  } catch (error) {
    console.error("[configuracion] no se pudo editar la cuenta:", error instanceof Error ? error.message : error);
    return { error: "servicio" };
  }
  revalidatePath("/[locale]/panel", "layout");
  return { ok: true };
}

const esquemaClave = z.object({ id: z.string().min(1).max(64), password: z.string().min(MIN_CLAVE).max(128) });

/** Asigna una contraseña temporal y cierra las sesiones abiertas de esa cuenta. */
export async function restablecerClave(_prev: EstadoCuenta, fd: FormData): Promise<EstadoCuenta> {
  const admin = await requireUser({ roles: ROLES_CONFIGURACION });
  const r = esquemaClave.safeParse({ id: fd.get("id"), password: fd.get("password") });
  if (!r.success) return { error: "clave", campos: ["password"] };
  // Restablecer la propia cierra la sesión actual: para eso está "Cambiar mi contraseña", que pide la actual.
  if (r.data.id === admin.id) return { error: "propioClave" };
  if (!dbConfigured) return { error: "servicio" };
  try {
    const [existe] = await db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.id, r.data.id)).limit(1);
    if (!existe) return { error: "noEncontrada" };
    await cambiarClave(db, r.data.id, r.data.password);
    await audit({ userId: admin.id, accion: "usuario.clave", entidad: "usuario", entidadId: r.data.id });
  } catch (error) {
    console.error("[configuracion] no se pudo cambiar la clave:", error instanceof Error ? error.message : error);
    return { error: "servicio" };
  }
  return { ok: true };
}
