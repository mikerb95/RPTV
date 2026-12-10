import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Módulo de control de ingresos y asistencia (Agente 3).
 *
 * Privacidad (Ley 1581 de 2012): las marcaciones derivan de datos biométricos, que son datos sensibles.
 * Aquí NO se guarda ninguna plantilla de huella ni imagen: solo el código del empleado en el reloj y la hora.
 * La autorización de cada colaborador queda registrada en `empleados.autorizacionBiometricosEn`.
 *
 * `empleados.userId` enlaza con la cuenta de usuario del Agente 4 (tabla de auth). Va sin llave foránea
 * para no acoplar los dos esquemas mientras se construyen en paralelo; coordinación puede añadirla después.
 */

export const tipoContrato = pgEnum("tipo_contrato", [
  "indefinido",
  "fijo",
  "obra_labor",
  "aprendizaje",
  "prestacion_servicios",
  "otro",
]);
export const origenMarcacion = pgEnum("origen_marcacion", ["reloj", "web", "manual"]);
export const tipoMarcacion = pgEnum("tipo_marcacion", ["entrada", "salida", "desconocido"]);
export const tipoNovedad = pgEnum("tipo_novedad", [
  "incapacidad",
  "vacaciones",
  "permiso",
  "licencia",
  "calamidad",
  "compensatorio",
  "otro",
]);
export const estadoNovedad = pgEnum("estado_novedad", ["pendiente", "aprobada", "rechazada"]);
export const estadoJornada = pgEnum("estado_jornada", [
  "completa",
  "incompleta",
  "ausente",
  "novedad",
  "descanso",
  "festivo",
]);

/** Horarios o turnos. Un turno nocturno de televisión (p. ej. 22:00 a 06:00) tiene `cruzaMedianoche`. */
export const horarios = pgTable("asistencia_horarios", {
  id: uuid().primaryKey().defaultRandom(),
  nombre: text().notNull(),
  /** Hora local de Bogotá en formato HH:MM. */
  horaEntrada: text().notNull(),
  horaSalida: text().notNull(),
  cruzaMedianoche: boolean().notNull().default(false),
  /** Días laborables: 0 domingo ... 6 sábado. */
  diasSemana: smallint().array().notNull().default([1, 2, 3, 4, 5]),
  minutosDescanso: integer().notNull().default(60),
  toleranciaMinutos: integer().notNull().default(5),
  activo: boolean().notNull().default(true),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const empleados = pgTable(
  "asistencia_empleados",
  {
    id: uuid().primaryKey().defaultRandom(),
    documento: text().notNull().unique(),
    nombre: text().notNull(),
    cargo: text(),
    area: text(),
    tipoContrato: tipoContrato().notNull().default("indefinido"),
    /** Opcional: solo para estimar valores de apoyo. No es liquidación de nómina. */
    salarioBase: numeric({ precision: 14, scale: 2 }),
    /** Código del empleado en el reloj biométrico (columna "No.", "AC-No.", "ID de Usuario"). */
    codigoReloj: text().unique(),
    horarioId: uuid().references(() => horarios.id, { onDelete: "set null" }),
    activo: boolean().notNull().default(true),
    /** Cuenta del panel (Agente 4). */
    userId: text().unique(),
    email: text(),
    fechaIngreso: date(),
    /** Autorización previa, expresa e informada para tratar datos biométricos (Ley 1581 de 2012, art. 6). */
    autorizacionBiometricosEn: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("asistencia_empleados_area_idx").on(t.area)],
);

/** Cada archivo del reloj importado. `hash` (SHA-256 del archivo) impide importar dos veces el mismo. */
export const importaciones = pgTable("asistencia_importaciones", {
  id: uuid().primaryKey().defaultRandom(),
  nombreArchivo: text().notNull(),
  hash: text().notNull().unique(),
  formato: text().notNull(),
  filasLeidas: integer().notNull().default(0),
  filasValidas: integer().notNull().default(0),
  filasDuplicadas: integer().notNull().default(0),
  filasError: integer().notNull().default(0),
  /** [{ fila, mensaje }] */
  errores: jsonb().$type<{ fila: number; mensaje: string }[]>().notNull().default([]),
  desde: timestamp({ withTimezone: true }),
  hasta: timestamp({ withTimezone: true }),
  creadoPor: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const marcaciones = pgTable(
  "asistencia_marcaciones",
  {
    id: uuid().primaryKey().defaultRandom(),
    empleadoId: uuid()
      .notNull()
      .references(() => empleados.id, { onDelete: "cascade" }),
    /** Instante exacto (UTC en la base; se muestra en America/Bogota). */
    instante: timestamp({ withTimezone: true }).notNull(),
    tipo: tipoMarcacion().notNull().default("desconocido"),
    origen: origenMarcacion().notNull(),
    dispositivo: text(),
    importacionId: uuid().references(() => importaciones.id, { onDelete: "set null" }),
    /** Obligatorio en ajustes manuales y anulaciones. */
    motivo: text(),
    autorId: text(),
    anulada: boolean().notNull().default(false),
    anuladaPor: text(),
    anuladaEn: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("asistencia_marcaciones_unica_idx").on(t.empleadoId, t.instante),
    index("asistencia_marcaciones_instante_idx").on(t.instante),
  ],
);

/** Resultado del motor de cálculo por empleado y día (el día en que empieza el turno). Minutos enteros. */
export const jornadas = pgTable(
  "asistencia_jornadas",
  {
    id: uuid().primaryKey().defaultRandom(),
    empleadoId: uuid()
      .notNull()
      .references(() => empleados.id, { onDelete: "cascade" }),
    fecha: date().notNull(),
    estado: estadoJornada().notNull(),
    entrada: timestamp({ withTimezone: true }),
    salida: timestamp({ withTimezone: true }),
    minutosTrabajados: integer().notNull().default(0),
    ordinariosDiurnos: integer().notNull().default(0),
    ordinariosNocturnos: integer().notNull().default(0),
    extrasDiurnas: integer().notNull().default(0),
    extrasNocturnas: integer().notNull().default(0),
    dominicalesDiurnos: integer().notNull().default(0),
    dominicalesNocturnos: integer().notNull().default(0),
    extrasDominicalesDiurnas: integer().notNull().default(0),
    extrasDominicalesNocturnas: integer().notNull().default(0),
    tardanza: integer().notNull().default(0),
    salidaTemprana: integer().notNull().default(0),
    /** Alertas e inconsistencias (marcaciones impares, duplicadas, excesos). */
    alertas: jsonb().$type<string[]>().notNull().default([]),
    calculadoEn: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("asistencia_jornadas_dia_idx").on(t.empleadoId, t.fecha)],
);

export const novedades = pgTable(
  "asistencia_novedades",
  {
    id: uuid().primaryKey().defaultRandom(),
    empleadoId: uuid()
      .notNull()
      .references(() => empleados.id, { onDelete: "cascade" }),
    tipo: tipoNovedad().notNull(),
    desde: date().notNull(),
    hasta: date().notNull(),
    /** Soporte en texto: número de incapacidad, radicado, descripción. No se suben archivos. */
    soporte: text(),
    observaciones: text(),
    estado: estadoNovedad().notNull().default("pendiente"),
    solicitadoPor: text().notNull(),
    revisadoPor: text(),
    revisadoEn: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("asistencia_novedades_empleado_idx").on(t.empleadoId, t.desde)],
);

/**
 * Festivos de Colombia. Los de ley se calculan en código (src/lib/asistencia/calculo/festivos.ts);
 * esta tabla guarda ajustes manuales: días adicionales (`tipo = "adicional"`) o días excluidos (`"excluido"`).
 */
export const festivos = pgTable("asistencia_festivos", {
  fecha: date().primaryKey(),
  nombre: text().notNull(),
  tipo: text().$type<"adicional" | "excluido">().notNull().default("adicional"),
  creadoPor: text(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/**
 * Parámetros legales con vigencia. Para una fecha se usa la fila con mayor `vigenteDesde` <= fecha.
 * Los valores por defecto viven en src/lib/asistencia/calculo/parametros.ts; una fila aquí los reemplaza.
 */
export const parametrosLegales = pgTable(
  "asistencia_parametros",
  {
    id: uuid().primaryKey().defaultRandom(),
    clave: text().notNull(),
    valor: numeric({ precision: 10, scale: 4 }).notNull(),
    vigenteDesde: date().notNull(),
    fuente: text(),
    notas: text(),
    creadoPor: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("asistencia_parametros_vigencia_idx").on(t.clave, t.vigenteDesde)],
);

export type Horario = typeof horarios.$inferSelect;
export type Empleado = typeof empleados.$inferSelect;
export type NuevoEmpleado = typeof empleados.$inferInsert;
export type Importacion = typeof importaciones.$inferSelect;
export type Marcacion = typeof marcaciones.$inferSelect;
export type Jornada = typeof jornadas.$inferSelect;
export type Novedad = typeof novedades.$inferSelect;
export type Festivo = typeof festivos.$inferSelect;
export type ParametroLegalFila = typeof parametrosLegales.$inferSelect;
