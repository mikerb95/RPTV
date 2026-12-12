import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import type * as schema from "@/db/schema";
import { cuentas, sesiones, usuarios } from "@/db/schema/auth";
import type { Rol } from "./guard";

type DB = NeonHttpDatabase<typeof schema>;

export const MIN_CLAVE = 12;

export function normalizarCorreo(email: string) {
  return email.trim().toLowerCase();
}

/**
 * Crea una cuenta con correo y contraseña. Como el registro público está apagado, esta es la única puerta:
 * la usan el script crear-admin.ts y la acción de Configuración (solo admin).
 * Devuelve null si el correo ya existe. `temporal`: la contraseña la eligió otra persona y se debe cambiar al entrar.
 */
export async function crearUsuario(db: DB, datos: { name: string; email: string; password: string; rol: Rol; empleadoId?: string | null; temporal?: boolean }) {
  const email = normalizarCorreo(datos.email);
  const [existe] = await db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.email, email)).limit(1);
  if (existe) return null;
  const id = crypto.randomUUID();
  const hash = await hashPassword(datos.password);
  // neon-http no tiene transacciones interactivas: batch envía las dos inserciones juntas y atómicas.
  await db.batch([
    db.insert(usuarios).values({ id, name: datos.name.trim(), email, emailVerified: true, rol: datos.rol, empleadoId: datos.empleadoId ?? null, debeCambiarClave: datos.temporal ?? false }),
    db.insert(cuentas).values({ id: crypto.randomUUID(), accountId: id, providerId: "credential", userId: id, password: hash }),
  ]);
  return id;
}

/** Asigna una contraseña temporal a una cuenta, cierra todas sus sesiones y la obliga a cambiarla al entrar. */
export async function cambiarClave(db: DB, userId: string, password: string) {
  const hash = await hashPassword(password);
  await db.batch([
    db.update(usuarios).set({ debeCambiarClave: true, updatedAt: new Date() }).where(eq(usuarios.id, userId)),
    db.update(cuentas).set({ password: hash, updatedAt: new Date() }).where(and(eq(cuentas.userId, userId), eq(cuentas.providerId, "credential"))),
    db.delete(sesiones).where(eq(sesiones.userId, userId)),
  ]);
}

export async function cerrarSesiones(db: DB, userId: string) {
  await db.delete(sesiones).where(eq(sesiones.userId, userId));
}
