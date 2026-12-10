import "server-only";
import { db } from "@/db";
import { crearAuth, type Auth } from "./config";

let instancia: Auth | undefined;

/**
 * Instancia única de Better Auth. Se crea al primer uso (no al importar) para que el build de Next no
 * falle cuando BETTER_AUTH_SECRET aún no está definida en el entorno de compilación.
 */
export function getAuth(): Auth {
  instancia ??= crearAuth(db);
  return instancia;
}
