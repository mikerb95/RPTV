import { pgEnum, pgTable, text, timestamp, uuid, boolean, index } from "drizzle-orm/pg-core";

/**
 * Lo que llega desde el sitio público. Lo escribe el Agente 2 (formularios) y lo lee el Agente 4 (bandeja del panel).
 * Fijado por coordinación: no cambies columnas sin avisar en tu informe.
 */
export const tipoSolicitud = pgEnum("tipo_solicitud", ["cotizacion", "hoja_de_vida", "agencia", "academia", "otro"]);
export const estadoSolicitud = pgEnum("estado_solicitud", ["nueva", "en_gestion", "respondida", "descartada"]);

export const solicitudes = pgTable(
  "solicitudes",
  {
    id: uuid().primaryKey().defaultRandom(),
    tipo: tipoSolicitud().notNull(),
    estado: estadoSolicitud().notNull().default("nueva"),
    nombre: text().notNull(),
    email: text().notNull(),
    telefono: text(),
    empresa: text(),
    /** cotizacion: tipo de proyecto (programa, documental, transmisión, comercial, alquiler de estudio...). hoja_de_vida: cargo. */
    asunto: text(),
    mensaje: text().notNull(),
    presupuesto: text(),
    fechaTentativa: text(),
    /** Enlace a portafolio u hoja de vida (no se suben archivos). */
    enlace: text(),
    idioma: text().notNull().default("es"),
    /** Autorización de tratamiento de datos (Ley 1581 de 2012): obligatoria, con la versión de la política aceptada. */
    aceptaDatos: boolean().notNull(),
    versionPolitica: text().notNull(),
    ipHash: text(),
    notasInternas: text(),
    asignadoA: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("solicitudes_estado_idx").on(t.estado, t.createdAt)],
);

export type Solicitud = typeof solicitudes.$inferSelect;
export type NuevaSolicitud = typeof solicitudes.$inferInsert;
