import "server-only";
import type { SessionUser } from "@/lib/auth/guard";
import { resolverParametros } from "./calculo/parametros";
import { valorarPeriodo } from "./calculo/valores";
import { minutosLocales, sumarDias, type FechaISO } from "./calculo/tiempo";
import { ajustesParametros, alcanceUsuario, ahoraMs, calcularEmpleados, horarioCalculo, hoyBogota, listarEmpleados } from "./datos";
import { jornadaCerrada } from "./tablero";
import { puedeGestionar } from "./permisos";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Lee y acota el periodo pedido (por defecto, del 1 del mes a hoy; máximo 93 días). */
export function leerPeriodo(sp: Record<string, string | string[] | undefined>): { desde: FechaISO; hasta: FechaISO; area: string | null } {
  const uno = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const hoy = hoyBogota();
  let hasta = FECHA.test(uno("hasta")) ? uno("hasta") : hoy;
  let desde = FECHA.test(uno("desde")) ? uno("desde") : `${hoy.slice(0, 8)}01`;
  if (desde > hasta) [desde, hasta] = [hasta, desde];
  if (sumarDias(desde, 92) < hasta) desde = sumarDias(hasta, -92);
  const area = uno("area").trim().slice(0, 80) || null;
  return { desde, hasta, area };
}

/** Datos del reporte según el alcance del usuario. El estimado en pesos solo para gestión. */
export async function datosReporte(user: SessionUser, desde: FechaISO, hasta: FechaISO, area: string | null) {
  const alcance = await alcanceUsuario(user);
  const todos = await listarEmpleados(alcance, { inactivos: true });
  const areas = [...new Set(todos.map((e) => e.area).filter((a): a is string => !!a))].sort();
  const lista = todos.filter((e) => !area || e.area === area);
  const [crudos, ajustes] = await Promise.all([calcularEmpleados(lista, desde, hasta), ajustesParametros()]);
  // Solo jornadas terminadas: un día futuro o el turno en curso no cuentan como ausencia ni como incompleta.
  const ahoraMin = minutosLocales(new Date(ahoraMs()));
  const calculos = crudos.map((c) => ({ ...c, dias: c.dias.filter((d) => jornadaCerrada(d, horarioCalculo(c.empleado.horario), ahoraMin)) }));
  const conDatos = calculos.filter((c) => c.empleado.activo || c.dias.some((d) => d.minutosTrabajados > 0));
  let valores: Record<string, number> | null = null;
  if (puedeGestionar(user.rol)) {
    const params = resolverParametros(ajustes);
    valores = {};
    for (const c of conDatos) {
      if (c.empleado.salarioBase !== null) valores[c.empleado.id] = valorarPeriodo(c.dias, Number(c.empleado.salarioBase), params).total;
    }
  }
  return { calculos: conDatos, areas, valores, ajustes };
}
