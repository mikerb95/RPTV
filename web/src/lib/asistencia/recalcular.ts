import "server-only";
import { inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { empleados, horarios, jornadas } from "@/db/schema/asistencia";
import { eq } from "drizzle-orm";
import { calcularEmpleados } from "./datos";
import { desdeMinutosLocales, type FechaISO } from "./calculo/tiempo";

/**
 * Guarda en `asistencia_jornadas` el resultado del motor (instantánea para reportes y para integrar con nómina).
 * Se llama después de importar, marcar, ajustar o aprobar novedades.
 */
export async function recalcularJornadas(empleadoIds: string[] | "todos", desde: FechaISO, hasta: FechaISO): Promise<number> {
  const filas = await db
    .select({ e: empleados, h: horarios })
    .from(empleados)
    .leftJoin(horarios, eq(empleados.horarioId, horarios.id))
    .where(empleadoIds === "todos" ? undefined : inArray(empleados.id, empleadoIds.length ? empleadoIds : ["00000000-0000-0000-0000-000000000000"]));
  const calculos = await calcularEmpleados(filas.map((f) => ({ ...f.e, horario: f.h })), desde, hasta);
  const valores = calculos.flatMap(({ empleado, dias }) =>
    dias.map((d) => ({
      empleadoId: empleado.id,
      fecha: d.fecha,
      estado: d.estado,
      entrada: d.entrada === null ? null : desdeMinutosLocales(d.entrada),
      salida: d.salida === null ? null : desdeMinutosLocales(d.salida),
      minutosTrabajados: d.minutosTrabajados,
      ordinariosDiurnos: d.ordinariosDiurnos,
      ordinariosNocturnos: d.ordinariosNocturnos,
      extrasDiurnas: d.extrasDiurnas,
      extrasNocturnas: d.extrasNocturnas,
      dominicalesDiurnos: d.dominicalesDiurnos,
      dominicalesNocturnos: d.dominicalesNocturnos,
      extrasDominicalesDiurnas: d.extrasDominicalesDiurnas,
      extrasDominicalesNocturnas: d.extrasDominicalesNocturnas,
      tardanza: d.tardanza,
      salidaTemprana: d.salidaTemprana,
      alertas: d.alertas as string[],
      calculadoEn: new Date(),
    })),
  );
  const columnas = [
    "estado", "entrada", "salida", "minutos_trabajados", "ordinarios_diurnos", "ordinarios_nocturnos", "extras_diurnas",
    "extras_nocturnas", "dominicales_diurnos", "dominicales_nocturnos", "extras_dominicales_diurnas",
    "extras_dominicales_nocturnas", "tardanza", "salida_temprana", "alertas", "calculado_en",
  ];
  const set = Object.fromEntries(columnas.map((c) => [c.replace(/_([a-z])/g, (_, l: string) => l.toUpperCase()), sql.raw(`excluded.${c}`)]));
  for (let i = 0; i < valores.length; i += 400) {
    await db.insert(jornadas).values(valores.slice(i, i + 400)).onConflictDoUpdate({ target: [jornadas.empleadoId, jornadas.fecha], set });
  }
  return valores.length;
}
