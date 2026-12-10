import { eq, sql } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import type * as schema from "@/db/schema";
import { bloqueosAcceso } from "@/db/schema/auth";

type DB = NeonHttpDatabase<typeof schema>;

/** Intentos fallidos permitidos antes de bloquear, ventana en la que se cuentan y duración del bloqueo. */
export const MAX_INTENTOS = 5;
export const VENTANA_MIN = 15;
export const BLOQUEO_MIN = 15;

/** Clave por correo normalizado. Se cuenta igual exista o no la cuenta, así no se revela nada. */
export function claveBloqueo(email: unknown) {
  return `correo:${String(email ?? "").trim().toLowerCase()}`;
}

/** Devuelve la fecha hasta la que está bloqueado, o null si puede intentar. */
export async function bloqueadoHasta(db: DB, clave: string): Promise<Date | null> {
  const [fila] = await db.select({ hasta: bloqueosAcceso.bloqueadoHasta }).from(bloqueosAcceso).where(eq(bloqueosAcceso.clave, clave)).limit(1);
  return fila?.hasta && fila.hasta.getTime() > Date.now() ? fila.hasta : null;
}

/** Suma un intento fallido. Si pasó la ventana desde el último, empieza de nuevo. Al llegar al máximo, bloquea. */
export async function registrarFallo(db: DB, clave: string) {
  const ventana = sql`now() - make_interval(mins => ${VENTANA_MIN})`;
  await db
    .insert(bloqueosAcceso)
    .values({ clave, intentos: 1, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: bloqueosAcceso.clave,
      set: {
        intentos: sql`case when ${bloqueosAcceso.updatedAt} < ${ventana} then 1 else ${bloqueosAcceso.intentos} + 1 end`,
        bloqueadoHasta: sql`case when ${bloqueosAcceso.updatedAt} >= ${ventana} and ${bloqueosAcceso.intentos} + 1 >= ${MAX_INTENTOS} then now() + make_interval(mins => ${BLOQUEO_MIN}) else ${bloqueosAcceso.bloqueadoHasta} end`,
        updatedAt: sql`now()`,
      },
    });
}

export async function limpiarFallos(db: DB, clave: string) {
  await db.delete(bloqueosAcceso).where(eq(bloqueosAcceso.clave, clave));
}
