/**
 * Datos de prueba del módulo de asistencia. Las personas son FICTICIAS (marcadas "Demo"); no corresponden a
 * colaboradores reales de RPTV.
 *
 * - `generarDemo(hoy)` es pura: la usan las pruebas, el Excel de ejemplo y la vista de demostración.
 * - Ejecutado directo, siembra la base (solo cuando coordinación ya creó las tablas):
 *     pnpm exec tsx src/lib/asistencia/seed.ts
 */
import { calcularPeriodo, type HorarioCalculo } from "./calculo/jornada";
import { instanteBogota, rangoFechas, sumarDias, diaSemana, type FechaISO } from "./calculo/tiempo";
import { conjuntoFestivos } from "./calculo/festivos";

export type HorarioDemo = HorarioCalculo & { id: string; nombre: string };
export type EmpleadoDemo = {
  id: string;
  documento: string;
  nombre: string;
  cargo: string;
  area: string;
  tipoContrato: "indefinido" | "fijo" | "obra_labor" | "prestacion_servicios";
  salarioBase: number | null;
  codigoReloj: string;
  horarioId: string;
  activo: boolean;
};
export type MarcacionDemo = { codigoReloj: string; empleadoId: string; instante: Date; tipo: "entrada" | "salida" | "desconocido"; dispositivo: string };
export type NovedadDemo = { id: string; empleadoId: string; tipo: "incapacidad" | "vacaciones" | "permiso" | "licencia" | "calamidad"; desde: FechaISO; hasta: FechaISO; estado: "pendiente" | "aprobada" | "rechazada"; soporte: string | null };

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const HORARIOS_DEMO: HorarioDemo[] = [
  { id: uuid(101), nombre: "Oficina", horaEntrada: "08:00", horaSalida: "17:00", cruzaMedianoche: false, diasSemana: [1, 2, 3, 4, 5], minutosDescanso: 60, toleranciaMinutos: 5 },
  { id: uuid(102), nombre: "Producción", horaEntrada: "07:00", horaSalida: "15:00", cruzaMedianoche: false, diasSemana: [1, 2, 3, 4, 5, 6], minutosDescanso: 60, toleranciaMinutos: 10 },
  { id: uuid(103), nombre: "Emisión nocturna", horaEntrada: "22:00", horaSalida: "06:00", cruzaMedianoche: true, diasSemana: [1, 2, 3, 4, 5], minutosDescanso: 0, toleranciaMinutos: 5 },
];

const [OF, PR, NO] = HORARIOS_DEMO.map((h) => h.id);

export const EMPLEADOS_DEMO: EmpleadoDemo[] = [
  { id: uuid(1), documento: "1000000001", nombre: "Ana Demo Ríos", cargo: "Productora de campo", area: "Producción", tipoContrato: "indefinido", salarioBase: 3_200_000, codigoReloj: "1", horarioId: PR, activo: true },
  { id: uuid(2), documento: "1000000002", nombre: "Bruno Demo Castaño", cargo: "Camarógrafo", area: "Producción", tipoContrato: "obra_labor", salarioBase: 2_600_000, codigoReloj: "2", horarioId: PR, activo: true },
  { id: uuid(3), documento: "1000000003", nombre: "Carla Demo Méndez", cargo: "Editora", area: "Posproducción", tipoContrato: "indefinido", salarioBase: 2_900_000, codigoReloj: "3", horarioId: OF, activo: true },
  { id: uuid(4), documento: "1000000004", nombre: "Diego Demo Parra", cargo: "Colorista", area: "Posproducción", tipoContrato: "fijo", salarioBase: 3_000_000, codigoReloj: "4", horarioId: OF, activo: true },
  { id: uuid(5), documento: "1000000005", nombre: "Elena Demo Suárez", cargo: "Operadora de máster", area: "Técnica", tipoContrato: "indefinido", salarioBase: 2_700_000, codigoReloj: "5", horarioId: NO, activo: true },
  { id: uuid(6), documento: "1000000006", nombre: "Fabián Demo Gil", cargo: "Ingeniero de emisión", area: "Técnica", tipoContrato: "indefinido", salarioBase: 3_400_000, codigoReloj: "6", horarioId: NO, activo: true },
  { id: uuid(7), documento: "1000000007", nombre: "Gloria Demo Peña", cargo: "Auxiliar de talento humano", area: "Administración", tipoContrato: "indefinido", salarioBase: 2_200_000, codigoReloj: "7", horarioId: OF, activo: true },
  { id: uuid(8), documento: "1000000008", nombre: "Hugo Demo Cárdenas", cargo: "Conductor", area: "Producción", tipoContrato: "fijo", salarioBase: 1_900_000, codigoReloj: "8", horarioId: PR, activo: true },
];

/** Generador pseudoaleatorio determinista (mulberry32) para que la demo y las pruebas den siempre lo mismo. */
function azar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const enMin = (f: FechaISO, minDelDia: number) => {
  const [y, m, d] = f.split("-").map(Number);
  return instanteBogota(y, m, d, 0, 0, 0).getTime() + minDelDia * 60_000;
};

/**
 * Marcaciones de `dias` días hasta `hoy` (incluido). En `hoy` solo hay entradas hasta `horaActual` (minutos).
 */
export function generarDemo(hoy: FechaISO, dias = 28, horaActual = 10 * 60) {
  const r = azar(20261209);
  const desde = sumarDias(hoy, -(dias - 1));
  const anios = [Number(desde.slice(0, 4)), Number(hoy.slice(0, 4))];
  const festivos = conjuntoFestivos([...new Set(anios)]);
  const marcaciones: MarcacionDemo[] = [];
  const novedades: NovedadDemo[] = [
    { id: uuid(201), empleadoId: uuid(4), tipo: "incapacidad", desde: sumarDias(hoy, -9), hasta: sumarDias(hoy, -7), estado: "aprobada", soporte: "EPS 0000-DEMO" },
    { id: uuid(202), empleadoId: uuid(7), tipo: "vacaciones", desde: sumarDias(hoy, 7), hasta: sumarDias(hoy, 18), estado: "pendiente", soporte: null },
    { id: uuid(203), empleadoId: uuid(2), tipo: "permiso", desde: sumarDias(hoy, -3), hasta: sumarDias(hoy, -3), estado: "aprobada", soporte: "Cita médica" },
  ];
  const enNovedad = (emp: string, f: FechaISO) => novedades.some((n) => n.empleadoId === emp && n.estado === "aprobada" && n.desde <= f && f <= n.hasta);

  for (const e of EMPLEADOS_DEMO) {
    const h = HORARIOS_DEMO.find((x) => x.id === e.horarioId)!;
    const [hh, mm] = h.horaEntrada.split(":").map(Number);
    const ini = hh * 60 + mm;
    let dur = (Number(h.horaSalida.slice(0, 2)) * 60 + Number(h.horaSalida.slice(3))) - ini;
    if (dur <= 0) dur += 1440;
    const disp = h.cruzaMedianoche ? "Máster" : "Recepción";
    for (const f of rangoFechas(desde, hoy)) {
      const laboral = h.diasSemana.includes(diaSemana(f)) && !festivos.has(f);
      const esHoy = f === hoy;
      // Producción a veces graba en domingo o festivo.
      const extraDia = !laboral && e.area === "Producción" && r() < 0.12;
      if ((!laboral && !extraDia) || enNovedad(e.id, f)) continue;
      if (!esHoy && r() < 0.03) continue; // ausencia
      const llegada = ini + Math.round((r() - 0.65) * 20) + (r() < 0.1 ? 15 + Math.round(r() * 25) : 0);
      if (esHoy && !h.cruzaMedianoche && llegada > horaActual) {
        if (r() < 0.6) continue;
      }
      const push = (min: number, tipo: MarcacionDemo["tipo"]) =>
        marcaciones.push({ codigoReloj: e.codigoReloj, empleadoId: e.id, instante: new Date(enMin(f, min)), tipo, dispositivo: disp });
      if (esHoy && h.cruzaMedianoche) continue; // el turno de hoy aún no empieza
      push(llegada, "entrada");
      if (r() < 0.05) push(llegada + 1, "entrada"); // doble toque
      if (esHoy) continue;
      if (r() < 0.04) continue; // sin salida
      const extra = r() < 0.25 ? 30 + Math.round(r() * 150) : 0;
      if (h.minutosDescanso > 0 && r() < 0.5) {
        const alm = ini + Math.floor(dur / 2) - 30 + Math.round(r() * 20);
        push(alm, "salida");
        push(alm + h.minutosDescanso - 5 + Math.round(r() * 10), "entrada");
      }
      const salida = ini + dur + Math.round((r() - 0.3) * 15) + extra - (r() < 0.05 ? 45 : 0);
      push(salida, "salida");
    }
  }
  marcaciones.sort((a, b) => a.instante.getTime() - b.instante.getTime());
  return { desde, hasta: hoy, horarios: HORARIOS_DEMO, empleados: EMPLEADOS_DEMO, marcaciones, novedades };
}

export type Demo = ReturnType<typeof generarDemo>;

/** Jornadas calculadas de la demo por empleado. */
export function jornadasDemo(demo: Demo, desde = demo.desde, hasta = demo.hasta) {
  return demo.empleados.map((e) => ({
    empleado: e,
    dias: calcularPeriodo({
      desde,
      hasta,
      horario: demo.horarios.find((h) => h.id === e.horarioId) ?? null,
      marcaciones: demo.marcaciones.filter((m) => m.empleadoId === e.id),
      novedades: demo.novedades.filter((n) => n.empleadoId === e.id),
    }),
  }));
}

async function sembrar() {
  const { config } = await import("dotenv");
  config({ path: ".env.local" });
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL en .env.local");
  const { neon } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-http");
  const s = await import("../../db/schema/asistencia");
  const db = drizzle({ client: neon(url), casing: "snake_case" });
  const hoy = new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);
  const demo = generarDemo(hoy);

  await db.insert(s.horarios).values(demo.horarios.map(({ id, nombre, horaEntrada, horaSalida, cruzaMedianoche, diasSemana, minutosDescanso, toleranciaMinutos }) => ({ id, nombre, horaEntrada, horaSalida, cruzaMedianoche, diasSemana, minutosDescanso, toleranciaMinutos }))).onConflictDoNothing();
  await db.insert(s.empleados).values(demo.empleados.map((e) => ({ ...e, salarioBase: e.salarioBase === null ? null : String(e.salarioBase) }))).onConflictDoNothing();
  for (let i = 0; i < demo.marcaciones.length; i += 500) {
    await db
      .insert(s.marcaciones)
      .values(demo.marcaciones.slice(i, i + 500).map((m) => ({ empleadoId: m.empleadoId, instante: m.instante, tipo: m.tipo, origen: "reloj" as const, dispositivo: m.dispositivo })))
      .onConflictDoNothing();
  }
  await db.insert(s.novedades).values(demo.novedades.map((n) => ({ ...n, solicitadoPor: "seed" }))).onConflictDoNothing();
  console.log(`Sembrado: ${demo.empleados.length} empleados, ${demo.marcaciones.length} marcaciones. Recalcula jornadas desde el panel (Reportes > Recalcular).`);
}

const ejecutadoDirecto = typeof process !== "undefined" && process.argv[1]?.endsWith("seed.ts");
if (ejecutadoDirecto) {
  sembrar().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
