/**
 * Crea el primer administrador del panel (no hay registro público).
 *
 *   pnpm tsx src/lib/auth/crear-admin.ts --correo persona@rafaelpovedatv.com --nombre "Nombre Apellido"
 *
 * La contraseña se pide por la terminal (no queda en el historial) o llega en la variable ADMIN_CLAVE.
 * Necesita DATABASE_URL (lee .env.local) y que las tablas ya existan (migraciones aplicadas).
 * Corre fuera de Next, por eso arma su propio cliente de base de datos en vez de importar src/db.
 */
import { config } from "dotenv";
import { createInterface } from "node:readline/promises";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../../db/schema";
import { crearUsuario, MIN_CLAVE } from "./usuarios";

config({ path: ".env.local" });
config();

function arg(nombre: string) {
  const i = process.argv.indexOf(`--${nombre}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

async function preguntar(texto: string) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const r = await rl.question(texto);
  rl.close();
  return r.trim();
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL (en .env.local o en el entorno).");

  const email = arg("correo") ?? (await preguntar("Correo del admin: "));
  const name = arg("nombre") ?? (await preguntar("Nombre completo: "));
  const password = process.env.ADMIN_CLAVE ?? (await preguntar(`Contraseña (mínimo ${MIN_CLAVE} caracteres): `));

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Correo no válido.");
  if (name.length < 2) throw new Error("Nombre no válido.");
  if (password.length < MIN_CLAVE) throw new Error(`La contraseña debe tener al menos ${MIN_CLAVE} caracteres.`);

  const db = drizzle({ client: neon(url), schema, casing: "snake_case" });
  const id = await crearUsuario(db, { name, email, password, rol: "admin" });
  if (!id) throw new Error("Ya existe una cuenta con ese correo.");
  await db.insert(schema.auditoria).values({ userId: id, accion: "usuario.crear", entidad: "usuario", entidadId: id, detalle: { rol: "admin", origen: "script crear-admin" } });
  console.log(`Admin creado: ${email} (${id}). Ya puede entrar en /es/ingresar.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
