import { pgEnum, pgTable, text, timestamp, boolean, integer, bigint, jsonb, uuid, index } from "drizzle-orm/pg-core";

/**
 * Acceso al panel (Agente 4). Tablas que pide Better Auth con el adaptador de Drizzle,
 * con nombres en español mapeados en src/lib/auth/server.ts (modelName):
 *   user -> usuarios, session -> sesiones, account -> cuentas,
 *   verification -> verificaciones, rateLimit -> limitesTasa.
 * Más bloqueosAcceso (bloqueo por intentos fallidos) y auditoria (bitácora).
 * Las claves de cada columna son las que usa Better Auth (camelCase); la base las guarda en snake_case.
 */

export const rol = pgEnum("rol", ["admin", "talento_humano", "produccion", "empleado"]);

export const usuarios = pgTable("usuarios", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  rol: rol().notNull().default("empleado"),
  /** Vínculo opcional con la ficha del empleado del módulo de asistencia (Agente 3). */
  empleadoId: text(),
  /** Un admin puede desactivar la cuenta: no inicia sesión y se cierran sus sesiones. */
  activo: boolean().notNull().default(true),
  /** La contraseña la asignó un admin (temporal): al entrar, la persona debe cambiarla antes de usar el panel. */
  debeCambiarClave: boolean().notNull().default(false),
  ultimoAcceso: timestamp({ withTimezone: true }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const sesiones = pgTable(
  "sesiones",
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull().unique(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sesiones_usuario_idx").on(t.userId)],
);

export const cuentas = pgTable(
  "cuentas",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => usuarios.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("cuentas_usuario_idx").on(t.userId)],
);

export const verificaciones = pgTable(
  "verificaciones",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("verificaciones_identificador_idx").on(t.identifier)],
);

/** Límite de tasa de Better Auth guardado en la base (sirve entre instancias serverless). */
export const limitesTasa = pgTable("limites_tasa", {
  id: text().primaryKey(),
  key: text().notNull().unique(),
  count: integer().notNull(),
  lastRequest: bigint({ mode: "number" }).notNull(),
});

/**
 * Bloqueo por intentos fallidos, por correo normalizado. Cuenta también correos que no existen,
 * así la respuesta es la misma y no revela si una cuenta existe.
 */
export const bloqueosAcceso = pgTable("bloqueos_acceso", {
  clave: text().primaryKey(),
  intentos: integer().notNull().default(0),
  bloqueadoHasta: timestamp({ withTimezone: true }),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** Bitácora: quién hizo qué, cuándo y sobre qué. Solo se inserta, nunca se edita. */
export const auditoria = pgTable(
  "auditoria",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text().references(() => usuarios.id, { onDelete: "set null" }),
    accion: text().notNull(),
    entidad: text().notNull(),
    entidadId: text(),
    detalle: jsonb(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("auditoria_fecha_idx").on(t.createdAt), index("auditoria_entidad_idx").on(t.entidad, t.createdAt)],
);

export type Usuario = typeof usuarios.$inferSelect;
export type RegistroAuditoria = typeof auditoria.$inferSelect;
