import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import type * as schema from "@/db/schema";
import { auditoria, cuentas, limitesTasa, sesiones, usuarios, verificaciones } from "@/db/schema/auth";
import { claveBloqueo, claveIp, ipBloqueada, limpiarFallos, registrarFalloIp, registrarIntento } from "./bloqueo";

type DB = NeonHttpDatabase<typeof schema>;

const RUTA_INGRESO = "/sign-in/email";

function urlBase() {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL && process.env.VERCEL_ENV === "production") return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return undefined;
}

/**
 * Configuración de Better Auth. Es una fábrica (recibe el cliente de base de datos) para que la use
 * tanto el servidor de Next (src/lib/auth/server.ts) como el script crear-admin.ts, que corre fuera de Next.
 *
 * - Solo correo y contraseña, sin registro público: las cuentas las crea un admin (src/lib/auth/usuarios.ts).
 * - Límite de tasa en la base para las rutas HTTP de /api/auth y, también para el acceso desde server actions,
 *   bloqueo por correo (más de 5 intentos en 15 minutos bloquean 15 minutos) y por IP (30 fallos en 15 minutos).
 * - Una cuenta desactivada no puede abrir sesión.
 */
export function crearAuth(db: DB) {
  return betterAuth({
    appName: "RPTV Central",
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: urlBase(),
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { usuarios, sesiones, cuentas, verificaciones, limitesTasa },
    }),
    user: {
      modelName: "usuarios",
      additionalFields: {
        rol: { type: "string", required: false, defaultValue: "empleado", input: false },
        empleadoId: { type: "string", required: false, input: false },
        activo: { type: "boolean", required: false, defaultValue: true, input: false },
        debeCambiarClave: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    session: {
      modelName: "sesiones",
      expiresIn: 60 * 60 * 24 * 3,
      updateAge: 60 * 60 * 12,
    },
    account: { modelName: "cuentas" },
    verification: { modelName: "verificaciones" },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      autoSignIn: false,
    },
    rateLimit: {
      enabled: true,
      storage: "database",
      modelName: "limitesTasa",
      window: 60,
      max: 100,
      customRules: {
        [RUTA_INGRESO]: { window: 60, max: 10 },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const [u] = await db.select({ activo: usuarios.activo }).from(usuarios).where(eq(usuarios.id, session.userId)).limit(1);
            if (!u?.activo) return false;
          },
          after: async (session) => {
            await db.update(usuarios).set({ ultimoAcceso: new Date() }).where(eq(usuarios.id, session.userId));
            await db.insert(auditoria).values({ userId: session.userId, accion: "sesion.inicio", entidad: "usuario", entidadId: session.userId });
          },
        },
      },
    },
    hooks: {
      // Si un hook "before" lanza el error, Better Auth no corre el "after": un intento bloqueado no se cuenta como fallo.
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== RUTA_INGRESO) return;
        const ip = claveIp(ctx.headers);
        const bloqueada = ip ? await ipBloqueada(db, ip) : false;
        const { permitido } = bloqueada ? { permitido: false } : await registrarIntento(db, claveBloqueo(ctx.body?.email));
        if (!permitido) throw new APIError("TOO_MANY_REQUESTS", { message: "BLOQUEADO", code: "BLOQUEADO" });
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== RUTA_INGRESO) return;
        if (ctx.context.newSession) {
          await limpiarFallos(db, claveBloqueo(ctx.body?.email));
          return;
        }
        const ip = claveIp(ctx.headers);
        if (ip) await registrarFalloIp(db, ip);
      }),
    },
    advanced: { database: { generateId: () => crypto.randomUUID() } },
    // nextCookies debe ir de último: deja las cookies de sesión cuando el acceso ocurre en una server action.
    plugins: [nextCookies()],
  });
}

export type Auth = ReturnType<typeof crearAuth>;
