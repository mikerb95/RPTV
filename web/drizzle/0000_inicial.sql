CREATE TYPE "public"."rol" AS ENUM('admin', 'talento_humano', 'produccion', 'empleado');--> statement-breakpoint
CREATE TYPE "public"."estado_jornada" AS ENUM('completa', 'incompleta', 'ausente', 'novedad', 'descanso', 'festivo');--> statement-breakpoint
CREATE TYPE "public"."estado_novedad" AS ENUM('pendiente', 'aprobada', 'rechazada');--> statement-breakpoint
CREATE TYPE "public"."origen_marcacion" AS ENUM('reloj', 'web', 'manual');--> statement-breakpoint
CREATE TYPE "public"."tipo_contrato" AS ENUM('indefinido', 'fijo', 'obra_labor', 'aprendizaje', 'prestacion_servicios', 'otro');--> statement-breakpoint
CREATE TYPE "public"."tipo_marcacion" AS ENUM('entrada', 'salida', 'desconocido');--> statement-breakpoint
CREATE TYPE "public"."tipo_novedad" AS ENUM('incapacidad', 'vacaciones', 'permiso', 'licencia', 'calamidad', 'compensatorio', 'otro');--> statement-breakpoint
CREATE TYPE "public"."estado_solicitud" AS ENUM('nueva', 'en_gestion', 'respondida', 'descartada');--> statement-breakpoint
CREATE TYPE "public"."tipo_solicitud" AS ENUM('cotizacion', 'hoja_de_vida', 'agencia', 'academia', 'otro');--> statement-breakpoint
CREATE TABLE "auditoria" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text,
	"accion" text NOT NULL,
	"entidad" text NOT NULL,
	"entidad_id" text,
	"detalle" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bloqueos_acceso" (
	"clave" text PRIMARY KEY NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"bloqueado_hasta" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cuentas" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "limites_tasa" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "limites_tasa_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "sesiones" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sesiones_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"rol" "rol" DEFAULT 'empleado' NOT NULL,
	"empleado_id" text,
	"activo" boolean DEFAULT true NOT NULL,
	"ultimo_acceso" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verificaciones" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "asistencia_empleados" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"documento" text NOT NULL,
	"nombre" text NOT NULL,
	"cargo" text,
	"area" text,
	"tipo_contrato" "tipo_contrato" DEFAULT 'indefinido' NOT NULL,
	"salario_base" numeric(14, 2),
	"codigo_reloj" text,
	"horario_id" uuid,
	"activo" boolean DEFAULT true NOT NULL,
	"user_id" text,
	"email" text,
	"fecha_ingreso" date,
	"autorizacion_biometricos_en" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "asistencia_empleados_documento_unique" UNIQUE("documento"),
	CONSTRAINT "asistencia_empleados_codigoReloj_unique" UNIQUE("codigo_reloj"),
	CONSTRAINT "asistencia_empleados_userId_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "asistencia_festivos" (
	"fecha" date PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"tipo" text DEFAULT 'adicional' NOT NULL,
	"creado_por" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "asistencia_horarios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"hora_entrada" text NOT NULL,
	"hora_salida" text NOT NULL,
	"cruza_medianoche" boolean DEFAULT false NOT NULL,
	"dias_semana" smallint[] DEFAULT '{1,2,3,4,5}' NOT NULL,
	"minutos_descanso" integer DEFAULT 60 NOT NULL,
	"tolerancia_minutos" integer DEFAULT 5 NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "asistencia_importaciones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre_archivo" text NOT NULL,
	"hash" text NOT NULL,
	"formato" text NOT NULL,
	"filas_leidas" integer DEFAULT 0 NOT NULL,
	"filas_validas" integer DEFAULT 0 NOT NULL,
	"filas_duplicadas" integer DEFAULT 0 NOT NULL,
	"filas_error" integer DEFAULT 0 NOT NULL,
	"errores" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"desde" timestamp with time zone,
	"hasta" timestamp with time zone,
	"creado_por" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "asistencia_importaciones_hash_unique" UNIQUE("hash")
);
--> statement-breakpoint
CREATE TABLE "asistencia_jornadas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empleado_id" uuid NOT NULL,
	"fecha" date NOT NULL,
	"estado" "estado_jornada" NOT NULL,
	"entrada" timestamp with time zone,
	"salida" timestamp with time zone,
	"minutos_trabajados" integer DEFAULT 0 NOT NULL,
	"ordinarios_diurnos" integer DEFAULT 0 NOT NULL,
	"ordinarios_nocturnos" integer DEFAULT 0 NOT NULL,
	"extras_diurnas" integer DEFAULT 0 NOT NULL,
	"extras_nocturnas" integer DEFAULT 0 NOT NULL,
	"dominicales_diurnos" integer DEFAULT 0 NOT NULL,
	"dominicales_nocturnos" integer DEFAULT 0 NOT NULL,
	"extras_dominicales_diurnas" integer DEFAULT 0 NOT NULL,
	"extras_dominicales_nocturnas" integer DEFAULT 0 NOT NULL,
	"tardanza" integer DEFAULT 0 NOT NULL,
	"salida_temprana" integer DEFAULT 0 NOT NULL,
	"alertas" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"calculado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "asistencia_marcaciones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empleado_id" uuid NOT NULL,
	"instante" timestamp with time zone NOT NULL,
	"tipo" "tipo_marcacion" DEFAULT 'desconocido' NOT NULL,
	"origen" "origen_marcacion" NOT NULL,
	"dispositivo" text,
	"importacion_id" uuid,
	"motivo" text,
	"autor_id" text,
	"anulada" boolean DEFAULT false NOT NULL,
	"anulada_por" text,
	"anulada_en" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "asistencia_novedades" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"empleado_id" uuid NOT NULL,
	"tipo" "tipo_novedad" NOT NULL,
	"desde" date NOT NULL,
	"hasta" date NOT NULL,
	"soporte" text,
	"observaciones" text,
	"estado" "estado_novedad" DEFAULT 'pendiente' NOT NULL,
	"solicitado_por" text NOT NULL,
	"revisado_por" text,
	"revisado_en" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "asistencia_parametros" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clave" text NOT NULL,
	"valor" numeric(10, 4) NOT NULL,
	"vigente_desde" date NOT NULL,
	"fuente" text,
	"notas" text,
	"creado_por" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "solicitudes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tipo" "tipo_solicitud" NOT NULL,
	"estado" "estado_solicitud" DEFAULT 'nueva' NOT NULL,
	"nombre" text NOT NULL,
	"email" text NOT NULL,
	"telefono" text,
	"empresa" text,
	"asunto" text,
	"mensaje" text NOT NULL,
	"presupuesto" text,
	"fecha_tentativa" text,
	"enlace" text,
	"idioma" text DEFAULT 'es' NOT NULL,
	"acepta_datos" boolean NOT NULL,
	"version_politica" text NOT NULL,
	"ip_hash" text,
	"notas_internas" text,
	"asignado_a" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "auditoria" ADD CONSTRAINT "auditoria_user_id_usuarios_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cuentas" ADD CONSTRAINT "cuentas_user_id_usuarios_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_user_id_usuarios_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asistencia_empleados" ADD CONSTRAINT "asistencia_empleados_horario_id_asistencia_horarios_id_fk" FOREIGN KEY ("horario_id") REFERENCES "public"."asistencia_horarios"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asistencia_jornadas" ADD CONSTRAINT "asistencia_jornadas_empleado_id_asistencia_empleados_id_fk" FOREIGN KEY ("empleado_id") REFERENCES "public"."asistencia_empleados"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asistencia_marcaciones" ADD CONSTRAINT "asistencia_marcaciones_empleado_id_asistencia_empleados_id_fk" FOREIGN KEY ("empleado_id") REFERENCES "public"."asistencia_empleados"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asistencia_marcaciones" ADD CONSTRAINT "asistencia_marcaciones_importacion_id_asistencia_importaciones_id_fk" FOREIGN KEY ("importacion_id") REFERENCES "public"."asistencia_importaciones"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "asistencia_novedades" ADD CONSTRAINT "asistencia_novedades_empleado_id_asistencia_empleados_id_fk" FOREIGN KEY ("empleado_id") REFERENCES "public"."asistencia_empleados"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "auditoria_fecha_idx" ON "auditoria" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "auditoria_entidad_idx" ON "auditoria" USING btree ("entidad","created_at");--> statement-breakpoint
CREATE INDEX "cuentas_usuario_idx" ON "cuentas" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sesiones_usuario_idx" ON "sesiones" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verificaciones_identificador_idx" ON "verificaciones" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "asistencia_empleados_area_idx" ON "asistencia_empleados" USING btree ("area");--> statement-breakpoint
CREATE UNIQUE INDEX "asistencia_jornadas_dia_idx" ON "asistencia_jornadas" USING btree ("empleado_id","fecha");--> statement-breakpoint
CREATE UNIQUE INDEX "asistencia_marcaciones_unica_idx" ON "asistencia_marcaciones" USING btree ("empleado_id","instante");--> statement-breakpoint
CREATE INDEX "asistencia_marcaciones_instante_idx" ON "asistencia_marcaciones" USING btree ("instante");--> statement-breakpoint
CREATE INDEX "asistencia_novedades_empleado_idx" ON "asistencia_novedades" USING btree ("empleado_id","desde");--> statement-breakpoint
CREATE UNIQUE INDEX "asistencia_parametros_vigencia_idx" ON "asistencia_parametros" USING btree ("clave","vigente_desde");--> statement-breakpoint
CREATE INDEX "solicitudes_estado_idx" ON "solicitudes" USING btree ("estado","created_at");