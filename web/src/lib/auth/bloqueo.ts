import { createHash } from "node:crypto";
import { eq, lt, sql } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import type * as schema from "@/db/schema";
import { bloqueosAcceso } from "@/db/schema/auth";

type DB = NeonHttpDatabase<typeof schema>;

/** Intentos permitidos por correo en la ventana, ventana en la que se cuentan y duración del bloqueo. */
export const MAX_INTENTOS = 5;
export const VENTANA_MIN = 15;
export const BLOQUEO_MIN = 15;
/** Fallos permitidos desde una misma IP (contra el barrido de muchos correos), en la misma ventana. */
export const MAX_FALLOS_IP = 30;

/** Clave por correo normalizado. Se cuenta igual exista o no la cuenta, así no se revela nada. */
export function claveBloqueo(email: unknown) {
  return `correo:${String(email ?? "").trim().toLowerCase()}`;
}

/** Clave por IP. Se guarda solo una huella (no la IP). null si la petición no trae IP (desarrollo local). */
export function claveIp(headers: Headers | undefined) {
  const ip = headers?.get("x-real-ip") ?? headers?.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!ip) return null;
  return `ip:${createHash("sha256").update(`rptv:${ip}`).digest("hex").slice(0, 32)}`;
}

/**
 * Cuenta el intento ANTES de verificar la contraseña, en una sola sentencia atómica, y dice si se permite.
 * Contar antes (y no después del fallo) evita que muchos intentos en paralelo pasen todos el control.
 * Si pasó la ventana o venció el bloqueo, empieza de nuevo. Durante un bloqueo no se alarga.
 */
export async function registrarIntento(db: DB, clave: string): Promise<{ permitido: boolean }> {
  const t = bloqueosAcceso;
  const bloqueado = sql`(${t.bloqueadoHasta} is not null and ${t.bloqueadoHasta} > now())`;
  const reinicia = sql`(${t.updatedAt} < now() - make_interval(mins => ${VENTANA_MIN}) or (${t.bloqueadoHasta} is not null and ${t.bloqueadoHasta} <= now()))`;
  const [fila] = await db
    .insert(t)
    .values({ clave, intentos: 1, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: t.clave,
      set: {
        intentos: sql`case when ${bloqueado} then ${t.intentos} when ${reinicia} then 1 else ${t.intentos} + 1 end`,
        bloqueadoHasta: sql`case when ${bloqueado} then ${t.bloqueadoHasta} when ${reinicia} then null when ${t.intentos} + 1 > ${MAX_INTENTOS} then now() + make_interval(mins => ${BLOQUEO_MIN}) else null end`,
        updatedAt: sql`case when ${bloqueado} then ${t.updatedAt} else now() end`,
      },
    })
    .returning({ hasta: t.bloqueadoHasta });
  return { permitido: !fila?.hasta || fila.hasta.getTime() <= Date.now() };
}

/** Para la IP solo se cuentan fallos (una oficina con muchas personas entrando no se bloquea). */
export async function ipBloqueada(db: DB, clave: string): Promise<boolean> {
  const [fila] = await db
    .select({ intentos: bloqueosAcceso.intentos })
    .from(bloqueosAcceso)
    .where(sql`${bloqueosAcceso.clave} = ${clave} and ${bloqueosAcceso.updatedAt} >= now() - make_interval(mins => ${VENTANA_MIN})`)
    .limit(1);
  return (fila?.intentos ?? 0) >= MAX_FALLOS_IP;
}

export async function registrarFalloIp(db: DB, clave: string) {
  const t = bloqueosAcceso;
  await db
    .insert(t)
    .values({ clave, intentos: 1, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: t.clave,
      set: {
        intentos: sql`case when ${t.updatedAt} < now() - make_interval(mins => ${VENTANA_MIN}) then 1 else ${t.intentos} + 1 end`,
        updatedAt: sql`now()`,
      },
    });
}

/** Acceso correcto: se borra el contador del correo y, de vez en cuando, las filas viejas de la tabla. */
export async function limpiarFallos(db: DB, clave: string) {
  await db.delete(bloqueosAcceso).where(eq(bloqueosAcceso.clave, clave));
  if (Math.random() < 0.1) {
    await db.delete(bloqueosAcceso).where(lt(bloqueosAcceso.updatedAt, sql`now() - interval '1 day'`));
  }
}
