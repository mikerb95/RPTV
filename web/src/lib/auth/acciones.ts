"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { isAPIError } from "better-auth/api";
import { z } from "zod";
import { db, dbConfigured } from "@/db";
import { usuarios } from "@/db/schema/auth";
import { redirect } from "@/i18n/navigation";
import { claveBloqueo, limpiarFallos, registrarIntento } from "./bloqueo";
import { audit, getUser, requireUser } from "./guard";
import { getAuth } from "./server";

export type EstadoIngreso = { error?: "credenciales" | "bloqueado" | "servicio" | "datos"; email?: string };

const esquema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

/**
 * Acceso con correo y contraseña. El mensaje de error es el mismo exista o no la cuenta,
 * y el bloqueo por intentos también se aplica a correos que no existen.
 */
export async function ingresar(_prev: EstadoIngreso, formData: FormData): Promise<EstadoIngreso> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const datos = esquema.safeParse({ email, password: formData.get("password") });
  if (!datos.success) return { error: "datos", email };
  if (!dbConfigured) return { error: "servicio", email };

  try {
    await getAuth().api.signInEmail({ body: datos.data, headers: await headers() });
  } catch (error) {
    if (isAPIError(error)) {
      if (error.statusCode === 429) return { error: "bloqueado", email };
      if (error.statusCode >= 500) return { error: "servicio", email };
      return { error: "credenciales", email };
    }
    console.error("[auth] fallo al ingresar:", error instanceof Error ? error.message : error);
    return { error: "servicio", email };
  }

  const locale = await getLocale();
  return redirect({ href: "/panel", locale });
}

export type EstadoClave = { ok?: boolean; error?: "actual" | "nueva" | "igual" | "servicio" | "bloqueado" };

const esquemaClave = z.object({
  actual: z.string().min(1).max(128),
  nueva: z.string().min(12).max(128),
});

/**
 * La persona cambia su propia contraseña (por ejemplo, la temporal que le dio el admin).
 * Pide la actual y cierra sus otras sesiones abiertas.
 */
export async function cambiarMiClave(_prev: EstadoClave, formData: FormData): Promise<EstadoClave> {
  const user = await requireUser();
  const datos = esquemaClave.safeParse({ actual: formData.get("actual"), nueva: formData.get("nueva") });
  if (!datos.success) return { error: datos.error.issues.some((i) => i.path[0] === "nueva") ? "nueva" : "actual" };
  if (datos.data.actual === datos.data.nueva) return { error: "igual" };
  if (!dbConfigured) return { error: "servicio" };
  // Mismo límite que el acceso: así esta acción no sirve para adivinar la contraseña de una sesión abierta.
  const { permitido } = await registrarIntento(db, claveBloqueo(user.email));
  if (!permitido) return { error: "bloqueado" };
  try {
    await getAuth().api.changePassword({
      body: { currentPassword: datos.data.actual, newPassword: datos.data.nueva, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (error) {
    if (isAPIError(error) && error.statusCode < 500) return { error: "actual" };
    console.error("[auth] fallo al cambiar la clave:", error instanceof Error ? error.message : error);
    return { error: "servicio" };
  }
  await limpiarFallos(db, claveBloqueo(user.email));
  await db.update(usuarios).set({ debeCambiarClave: false, updatedAt: new Date() }).where(eq(usuarios.id, user.id));
  await audit({ userId: user.id, accion: "usuario.clavePropia", entidad: "usuario", entidadId: user.id });
  // Si venía de una contraseña temporal, el marco del panel vuelve a mostrar el contenido.
  revalidatePath("/[locale]/panel", "layout");
  return { ok: true };
}

export async function salir() {
  const user = await getUser();
  try {
    await getAuth().api.signOut({ headers: await headers() });
    if (user) await audit({ userId: user.id, accion: "sesion.cierre", entidad: "usuario", entidadId: user.id });
  } catch (error) {
    console.error("[auth] fallo al salir:", error instanceof Error ? error.message : error);
  }
  const locale = await getLocale();
  redirect({ href: "/ingresar", locale });
}
